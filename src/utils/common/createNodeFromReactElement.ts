import { createRoot } from 'react-dom/client';

/**
 * Creates a custom marker node for the Google Map.
 * @param reactElement - The React element to render as the custom marker.
 * @returns A custom marker node.
 */
export function createNodeFromReactElement(reactElement: React.ReactElement) {
	const node = document.createElement('div');
	createRoot(node).render(reactElement);
	return node;
}
