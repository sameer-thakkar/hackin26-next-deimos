import { MiniMap } from 'react-zoom-pan-pinch';

import { COLORS } from '@headout/fresh-aer';

import type { ZoomControlPanelComponentProps } from 'Containers/common/reservationSeatmap/interface';
import { ZoomControlPanel } from 'Containers/common/reservationSeatmap/style';

import { ZoomIn, ZoomOut } from 'Assets/svg/selectScreen';

export const ZoomControlPanelComponent = ({
	minimapVisible,
	showMinimap,
	isDesktop,
	seatmapElement,
	onZoomIn,
	onZoomOut,
}: ZoomControlPanelComponentProps) => {
	return (
		<ZoomControlPanel
			$toggleMinimap={minimapVisible}
			$showMinimap={showMinimap}
		>
			<MiniMap
				css={{
					borderRadius: '0.4688rem',
				}}
				className='minimap'
				height={isDesktop ? 100 : 130}
				borderColor={COLORS.BRAND_COLORS.PURPS}
			>
				{seatmapElement}
			</MiniMap>
			<div className='zoom'>
				<button onClick={onZoomIn}>
					<ZoomIn />
				</button>
				<button onClick={onZoomOut}>
					<ZoomOut />
				</button>
			</div>
		</ZoomControlPanel>
	);
};
