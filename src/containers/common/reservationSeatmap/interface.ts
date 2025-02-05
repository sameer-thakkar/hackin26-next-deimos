import type { Dispatch, MutableRefObject, SetStateAction } from 'react';

export type ReservationSeatmapProps = {
	id: string;
	seatsObject: any;
	disablePan?: boolean;
	disableZoomInteractions?: boolean;
	showZoomControls?: boolean;
	minScale?: number;
	maxScale?: number;
	autoZoom?: boolean;
	showMinimap?: boolean;
	setIsPanning?: Dispatch<SetStateAction<boolean>>;
	isDesktop: boolean;
};

export type SeatmapProps = {
	autoZoom?: boolean;
	isDesktop: boolean;
	zoomToElement: Function;
	uid: string;
	seatmapContainerRef: MutableRefObject<HTMLDivElement | null>;
	svgContent: string;
	seatsSelector: string[];
	fallBackSelector: string[];
	seatCount: number;
	highlighterPosition?: { x?: number; y?: number };
	highlighterSize: number;
	tickContainerSize: number;
	sectionColor: string;
	minimapVisible: boolean;
	showZoomControls: boolean;
	showMinimap: boolean;
	toggleMinimap: Dispatch<SetStateAction<boolean>>;
	zoomOut: Function;
	trackZoom: Function;
};

export type ZoomControlPanelComponentProps = {
	minimapVisible: boolean;
	showMinimap: boolean;
	isDesktop: boolean;
	seatmapElement: JSX.Element;
	onZoomIn: () => void;
	onZoomOut: () => void;
};

export type getterProps = {
	selector: string;
	idx: number;
};
