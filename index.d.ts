declare module '*.svg' {
	const ReactComponent: React.FC<React.SVGProps<SVGSVGElement>>;
	export default ReactComponent;
}

declare namespace JSX {
	interface IntrinsicElements {
		'amp-img': any;
	}
}
