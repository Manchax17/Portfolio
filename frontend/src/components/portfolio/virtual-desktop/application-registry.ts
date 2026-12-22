/* W01 ApplicationRegistry: declarative, typed description of the
   applications each VirtualDesktop instance can host. Registering a new
   application is one definition here plus its (single, SSR-rendered) view;
   the desktop shell and the future WindowManager (W02) do not change.
   Definitions carry no state and no DOM: views are located by selector. */

export type DesktopInstanceId = 'professional' | 'accessories';

export type DesktopAppIcon = 'terminal' | 'editor' | 'pet' | 'disc' | 'window' | 'folder' | 'file-text';

export interface DesktopAppDefinition {
	/** Stable application id, unique within its instance. */
	id: string;
	/** Accessible title (already localized by the caller). */
	label: string;
	icon: DesktopAppIcon;
	/** Selector of the app's single existing view node (ADR-0016). */
	viewSelector: string;
}

/** Contract the WindowManager (W02) consumes per window; geometry, focus
 *  and z-order live in window-manager.ts (ManagedWindow). */
export type DesktopWindowStatus = 'conventional' | 'open' | 'minimized' | 'closed';

export interface DesktopWindowContract {
	appId: string;
	status: DesktopWindowStatus;
	maximized?: boolean;
}

/** Professional workspace apps: editor and terminal (W01/W04) plus the
 *  file explorer and Markdown viewer (W05). */
export const createProfessionalApps = (labels: {
	editor: string;
	terminal: string;
	explorer: string;
	viewer: string;
}): DesktopAppDefinition[] => [
	{ id: 'editor', label: labels.editor, icon: 'editor', viewSelector: '.pn-editor' },
	{ id: 'terminal', label: labels.terminal, icon: 'terminal', viewSelector: '.pn-terminal' },
	{ id: 'explorer', label: labels.explorer, icon: 'folder', viewSelector: '[data-file-explorer]' },
	{ id: 'viewer', label: labels.viewer, icon: 'file-text', viewSelector: '[data-markdown-viewer]' },
];

/** Accessories workspace apps: Bit and Disc Player, reused as-is (W07 will
 *  move them under the full window manager; W01 only proves the hosting). */
export const createAccessoryApps = (discLabel: string): DesktopAppDefinition[] => [
	{ id: 'pet', label: 'Bit', icon: 'pet', viewSelector: '[data-pet]' },
	{ id: 'disc', label: discLabel, icon: 'disc', viewSelector: '[data-disc-player]' },
];

/** DTE01 unified registry: professional + accessories + settings launcher
 *  in a single declarative list for the one VirtualDesktop instance. */
export const createUnifiedApps = (labels: {
	editor: string;
	terminal: string;
	explorer: string;
	viewer: string;
	disc: string;
	settings: string;
}): DesktopAppDefinition[] => [
	...createProfessionalApps(labels),
	...createAccessoryApps(labels.disc),
	{ id: 'settings', label: labels.settings, icon: 'window', viewSelector: '[data-settings-launcher]' },
];
