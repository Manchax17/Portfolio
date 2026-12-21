/**
 * C03 check: codec session state machine + dialogues (pure modules).
 * Run: node frontend/scripts/check-codec-dialogue.mjs (no browser needed)
 * Covers transitions, invalid/repeated events, progressive writing,
 * completion, advance/replay/end/restart, active speaker, semantic
 * events for C04, dialogue content from real portfolio sources (ES/EN),
 * and frame selection agreement with the session speaker.
 */
const {
	createCodecSession,
	startCall,
	connectionEstablished,
	tickWriting,
	completeLine,
	advance,
	replayLine,
	endCall,
	activeSpeaker,
	visibleText,
} = await import('../src/components/portfolio/virtual-desktop/codec-session.ts');
const { getWelcomeDialogue, getCodecDialogues } = await import('../src/components/portfolio/virtual-desktop/codec-dialogues.ts');
const { selectPortraitFrame } = await import('../src/components/portfolio/virtual-desktop/codec-assets.ts');
const { getBooks } = await import('../src/components/portfolio/bookContent.ts');

let failures = 0;
const check = (name, ok, detail = '') => {
	console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
	if (!ok) failures++;
};
const dlg = getWelcomeDialogue('es');
const fresh = () => createCodecSession(dlg);

// Content
check('dialogue stable ids', dlg.id === 'welcome' && dlg.lines[0].id === 'welcome-01' && dlg.lines.length === 6);
check('speakers alternate unknown/manchax17', dlg.lines.map(l => l.speaker).join(',') === 'unknown,manchax17,unknown,manchax17,unknown,manchax17');
const realTitles = getBooks('es').books.find(b => b.key === 'projects').pages.map(p => p.title);
check('line 4 contains real project titles', realTitles.every(t => dlg.lines[3].text.includes(t)));
check('no invented stats in dialogue', !/\d+\s*(años|anos|clients|usuarios|proyectos completados)/i.test(dlg.lines.map(l => l.text).join(' ')));
check('EN dialogue localized, same ids/speakers', (() => { const en = getWelcomeDialogue('en'); return en.lines.length === 6 && en.lines[0].id === 'welcome-01' && en.lines[0].text.includes('do you read me') && en.lines[5].speaker === 'manchax17'; })());
check('registry returns at least welcome', getCodecDialogues('es')[0].id === 'welcome');

// Transitions
{
	const s = fresh();
	check('starts idle, no speaker', s.status === 'idle' && activeSpeaker(s) === null && visibleText(s) === '');
	check('advance in idle is no-op', advance(s).changed === false && s.status === 'idle');
	check('tick in idle is no-op', tickWriting(s).changed === false);
	check('complete in idle is no-op', completeLine(s).changed === false);
	check('end in idle is no-op', endCall(s).changed === false);
	check('replay in idle is no-op', replayLine(s).changed === false);

	const started = startCall(s);
	check('start -> connecting + call-started', started.changed && s.status === 'connecting' && started.events.includes('call-started'));
	check('double startCall is no-op (no parallel call)', startCall(s).changed === false && s.status === 'connecting');
	check('advance while connecting no-op', advance(s).changed === false);

	const connected = connectionEstablished(s);
	check('connected -> writing unknown', s.status === 'writing' && activeSpeaker(s) === 'unknown' && connected.events.includes('connected') && connected.events.includes('writing-unknown'));
	check('repeat connectionEstablished no-op', connectionEstablished(s).changed === false);

	tickWriting(s, 5);
	check('typing reveals prefix only', visibleText(s) === dlg.lines[0].text.slice(0, 5));
	const completed = completeLine(s);
	check('complete -> awaiting full text', completed.changed && s.status === 'awaiting' && visibleText(s) === dlg.lines[0].text);
	check('tick in awaiting no-op', tickWriting(s).changed === false);

	const adv = advance(s);
	check('advance -> next line writing manchax17', s.status === 'writing' && s.lineIndex === 1 && activeSpeaker(s) === 'manchax17' && adv.events.includes('advanced') && adv.events.includes('writing-manchax17'));
	check('advance during writing completes line', advance(s).changed && s.status === 'awaiting' && visibleText(s) === dlg.lines[1].text);

	const replay = replayLine(s);
	check('replay restarts current line', replay.changed && s.status === 'writing' && s.shownChars === 0 && visibleText(s) === '');

	// rapid repeated advances cannot skip inconsistently
	advance(s); // complete line 2
	advance(s); // -> line 3 (index2) writing
	check('rapid advance lands coherently', s.lineIndex === 2 && s.status === 'writing');

	const endedByEnd = endCall(s);
	check('end during writing -> ended + event', endedByEnd.changed && s.status === 'ended' && endedByEnd.events.includes('ended'));
	check('end again no-op', endCall(s).changed === false);
	check('restart after end', startCall(s).changed && s.status === 'connecting' && s.lineIndex === 0);
}
{
	// full walk to ended via advance at last line
	const s = fresh();
	startCall(s); connectionEstablished(s);
	let guard = 0;
	while (s.status !== 'ended' && guard++ < 50) {
		if (s.status === 'writing') completeLine(s);
		else if (s.status === 'awaiting') advance(s);
		else break;
	}
	check('full conversation ends at last line', s.status === 'ended' && s.lineIndex === dlg.lines.length - 1 && visibleText(s) === dlg.lines.at(-1).text);
	const replayed = replayLine(s);
	check('replay after ended restarts last line', replayed.changed && s.status === 'writing' && s.lineIndex === dlg.lines.length - 1 && s.shownChars === 0);
	endCall(s);
	check('restart from ended resets to line 0 on connect', (() => { startCall(s); connectionEstablished(s); return s.lineIndex === 0 && activeSpeaker(s) === 'unknown'; })());
}
{
	// tickWriting auto-completes at exact length
	const s = fresh();
	startCall(s); connectionEstablished(s);
	tickWriting(s, 10000);
	check('tickWriting clamps and awaits on completion', s.status === 'awaiting' && s.shownChars === dlg.lines[0].text.length);
}
// Frame agreement with session speaker
{
	const s = fresh();
	startCall(s); connectionEstablished(s);
	const fUnknown = selectPortraitFrame('unknown', { writing: activeSpeaker(s) === 'unknown', elapsedMs: 0 });
	const fMan = selectPortraitFrame('manchax17', { writing: activeSpeaker(s) === 'manchax17', elapsedMs: 0 });
	check('active speaker talks, other idles', fUnknown.startsWith('talk') && fMan === 'idle');
	completeLine(s);
	const fAfter = selectPortraitFrame('unknown', { writing: s.status === 'writing' && activeSpeaker(s) === 'unknown', elapsedMs: 100 });
	check('mouth stops after writing completes', fAfter === 'idle');
}

console.log(failures ? `\n${failures} FAILURE(S)` : '\nALL PASS');
process.exit(failures ? 1 : 0);
