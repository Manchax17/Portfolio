/* W06 desktop shortcuts: declarative file/directory entries on the
   professional surface that open existing singleton applications
   (explorer/viewer) at a real VFS path. No content is duplicated. */
import type { DesktopAppIcon } from './application-registry.ts';

export interface DesktopShortcutDefinition {
	id: string;
	label: string;
	icon: DesktopAppIcon;
	/** Application to open/focus, e.g. 'explorer' | 'viewer'. */
	appId: string;
	/** Absolute virtual path handed to that application. */
	path: string;
}

export const VIRTUAL_HOME_PATH = '/home/manchax17';

export function createProfessionalShortcuts(labels: {
	projects: string;
	about: string;
	trayectoria: string;
	technologies: string;
}): DesktopShortcutDefinition[] {
	return [
		{ id: 'projects', label: labels.projects, icon: 'folder', appId: 'explorer', path: `${VIRTUAL_HOME_PATH}/projects` },
		{ id: 'about', label: labels.about, icon: 'file-text', appId: 'viewer', path: `${VIRTUAL_HOME_PATH}/about.md` },
		{ id: 'trayectoria', label: labels.trayectoria, icon: 'file-text', appId: 'viewer', path: `${VIRTUAL_HOME_PATH}/trayectoria.md` },
		{ id: 'technologies', label: labels.technologies, icon: 'file-text', appId: 'viewer', path: `${VIRTUAL_HOME_PATH}/technologies.md` },
	];
}
