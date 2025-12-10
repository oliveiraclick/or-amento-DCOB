import { ProjectState } from '../types';

const STORAGE_KEY_PREFIX = 'dcob_project_';
const INDEX_KEY = 'dcob_projects_index';

export interface ProjectSummary {
    id: string;
    name: string;
    clientName: string;
    updatedAt: string;
}

export const StorageService = {
    // Generate a simple unique ID
    generateId: (): string => {
        return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
    },

    // List all saved projects (metadata only)
    listProjects: (): ProjectSummary[] => {
        // console.log("StorageService: listProjects called");
        try {
            const indexStr = localStorage.getItem(INDEX_KEY);
            // console.log("StorageService: indexStr", indexStr);
            return indexStr ? JSON.parse(indexStr) : [];
        } catch (e) {
            console.error("Error listing projects", e);
            return [];
        }
    },

    // Save a project (create or update)
    saveProject: (project: ProjectState): ProjectState => {
        const projects = StorageService.listProjects();
        const now = new Date().toISOString();

        let forcedId = project.id;
        if (!forcedId) {
            forcedId = StorageService.generateId();
        }

        const projectToSave: ProjectState = {
            ...project,
            id: forcedId,
            updatedAt: now,
            createdAt: project.createdAt || now
        };

        // Save actual data
        localStorage.setItem(`${STORAGE_KEY_PREFIX}${forcedId}`, JSON.stringify(projectToSave));

        // Update index
        const summary: ProjectSummary = {
            id: forcedId,
            name: projectToSave.name,
            clientName: projectToSave.clientName,
            updatedAt: now
        };

        const existingIndex = projects.findIndex(p => p.id === forcedId);
        if (existingIndex >= 0) {
            projects[existingIndex] = summary;
        } else {
            projects.push(summary);
        }

        localStorage.setItem(INDEX_KEY, JSON.stringify(projects));

        return projectToSave;
    },

    // Load a full project by ID
    loadProject: (id: string): ProjectState | null => {
        try {
            const data = localStorage.getItem(`${STORAGE_KEY_PREFIX}${id}`);
            if (!data) return null;
            return JSON.parse(data);
        } catch (e) {
            console.error("Error loading project", e);
            return null;
        }
    },

    // Delete a project
    deleteProject: (id: string): void => {
        const projects = StorageService.listProjects();
        const updatedIndex = projects.filter(p => p.id !== id);

        localStorage.removeItem(`${STORAGE_KEY_PREFIX}${id}`);
        localStorage.setItem(INDEX_KEY, JSON.stringify(updatedIndex));
    },

    // Migration helper: Import the legacy single-save project if it exists
    checkAndMigrateLegacy: (): ProjectState | null => {
        // console.log("StorageService: checkAndMigrateLegacy called");
        const legacy = localStorage.getItem('devEstimaProject');
        if (legacy) {
            try {
                const parsed = JSON.parse(legacy);
                // Avoid re-migrating if it already looks like a new project structure or we already did it
                // Ideally, we just return it and let the App save it as a new distinct project
                // But to prevent duplicating it every reload, perhaps we delete the legacy key after successful save.
                // For now, let's just return it. The App will decide when to call saveProject.
                return parsed;
            } catch (e) {
                console.error("StorageService: Migration failed", e);
                return null;
            }
        }
        return null;
    },

    clearLegacy: () => {
        localStorage.removeItem('devEstimaProject');
    }
};

console.log("StorageService Loaded");
