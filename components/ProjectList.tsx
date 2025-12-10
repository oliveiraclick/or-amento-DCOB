import React from 'react';

interface ProjectListProps {
    currentProjectId?: string;
    onSelectProject: (id: string) => void;
    onNewProject: () => void;
    isOpen: boolean;
    onClose: () => void;
}

export const ProjectList: React.FC<ProjectListProps> = ({ isOpen, onClose }) => {
    console.log("Minimal ProjectList Rendered");
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-50 bg-black/50 text-white flex items-center justify-center">
            <div className="bg-slate-800 p-8 rounded">
                <h1>Project List Debug</h1>
                <button onClick={onClose} className="mt-4 bg-red-500 px-4 py-2 rounded">Close</button>
            </div>
        </div>
    );
};
