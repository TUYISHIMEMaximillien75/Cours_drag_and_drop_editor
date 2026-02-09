import type { EditorState } from '../state/types';
import { generateId } from './utils';

export const templates: Record<string, EditorState> = {
    basic: {
        elements: [
            {
                id: generateId(),
                type: 'text',
                content: 'Welcome to the Course',
                style: {
                    fontSize: '32px',
                    fontWeight: 'bold',
                    textAlign: 'center',
                    marginBottom: '24px',
                    padding: '10px'
                },
            },
            {
                id: generateId(),
                type: 'image',
                content: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop&q=60',
                style: {
                    marginBottom: '24px',
                    padding: '0px',
                    borderRadius: '8px'
                },
            },
            {
                id: generateId(),
                type: 'text',
                content: 'This is the introduction to the course content. You can edit this text directly on the canvas.',
                style: {
                    fontSize: '16px',
                    padding: '10px',
                    textAlign: 'center',
                    color: '#666'
                },
            },
        ],
        selectedElementId: null,
        past: [],
        future: [],
        previewMode: 'desktop',
    },
    portfolio: {
        elements: [
            {
                id: generateId(),
                type: 'hero',
                content: 'Creative Designer & Developer\nHelping brands build digital experiences that matter.',
                style: {
                    marginBottom: '40px',
                    textAlign: 'center'
                }
            },
            {
                id: generateId(),
                type: 'image',
                content: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1200&auto=format&fit=crop&q=60',
                style: {
                    marginBottom: '32px',
                    width: '100%',
                    borderRadius: '12px'
                }
            },
            {
                id: generateId(),
                type: 'text',
                content: 'My Skills & Expertise',
                style: {
                    fontSize: '24px',
                    fontWeight: 'bold',
                    marginBottom: '16px',
                    textAlign: 'center'
                }
            },
            {
                id: generateId(),
                type: 'list',
                content: 'Modern UI/UX Design with Tailwind CSS, React & Next.js Development, Brand Identity & Strategy, Responsive Web Applications',
                style: {
                    marginBottom: '40px',
                    padding: '20px'
                }
            }
        ],
        selectedElementId: null,
        past: [],
        future: [],
        previewMode: 'desktop'
    },
    business: {
        elements: [
            {
                id: generateId(),
                type: 'hero',
                content: 'Revolutionizing Team Collaboration\nThe ultimate platform for modern distributed teams.',
                style: {
                    marginBottom: '24px',
                    textAlign: 'center'
                }
            },
            {
                id: generateId(),
                type: 'video',
                content: 'YouTube: Product Walkthrough 2024',
                style: {
                    marginBottom: '32px',
                    width: '90%',
                    margin: '0 auto 32px auto'
                }
            },
            {
                id: generateId(),
                type: 'list',
                content: 'Real-time synchronization across all devices, Enterprise-grade security and encryption, Seamless integration with your favorite tools, Advanced analytics and reporting',
                style: {
                    marginBottom: '40px',
                    padding: '24px',
                    backgroundColor: '#f8fafc',
                    borderRadius: '16px'
                }
            }
        ],
        selectedElementId: null,
        past: [],
        future: [],
        previewMode: 'desktop'
    }
};
