import { Box, Icon, Link } from '@headout/eevee';
import { Image } from '@headout/espeon/components/common/Image';
import SvgChevronRight from '@headout/onix/web/ui/chevron/stroke/ChevronRight';
import { css } from '@headout/pixie/css';

import { ZoomOut } from 'Assets/svg/zoomout';

import { trackEvent } from 'Utils/analytics';

import { strings } from 'Constants/strings';

const DUMMY_IMAGE_URL =
	'https://cdn-imgix-open.headout.com/ltt-3023/stalls_w46.jpg?auto=format&h=10&w=10&crop=faces&fit=crop&fm=jpeg&q=112.5';

const containerStyles = {
	display: 'flex',
	gap: 'space.4',
	paddingTop: 'space.8',
	borderTop:
		'1px solid var(--Color-Semantic-Dividers-primary, rgba(240, 240, 240, 1))',
	marginTop: 'space.8',
	cursor: 'pointer',
} as const;

const imageContainerStyles = {
	height: '20px',
	width: '24px',
	border: '1px solid #FFFFFF',
	boxShadow: '0px 1.71px 5.77px 0px #00000026',
	borderRadius: '4px',
	overflow: 'hidden',
	transform: 'rotate(-6deg)',
} as const;

const imageStyles = {
	height: '100%',
	width: '100%',
} as const;

const iconOverlayStyles = {
	position: 'absolute' as const,
	bottom: '0',
	right: '0',
	zIndex: 10,
	height: '100%',
	width: '100%',
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
} as const;

export const SeatViewCta = ({
	onSeatViewClick,
	row,
	seat,
	section,
	index,
}: {
	onSeatViewClick?: (props: {
		row: string;
		seat: string;
		section: string;
		idx: number;
	}) => void;
	row: string;
	seat: string;
	section: string;
	index: number;
}) => {
	return (
		<Box
			className={css(containerStyles)}
			onClick={() => {
				trackEvent({
					eventName: 'View From Seats CTA Clicked',
					Placement: 'Seat List',
					properties: {
						row,
						seat,
						section,
						index,
					},
				});
				onSeatViewClick?.({
					row,
					seat,
					section,
					idx: index,
				});
			}}
		>
			<Box className={css(imageContainerStyles)}>
				<Image
					url={DUMMY_IMAGE_URL}
					alt='seat'
					className={css(imageStyles)}
				/>
				<Box className={css(iconOverlayStyles)}>
					<Icon svg={ZoomOut} height={14} width={14} color='white' />
				</Box>
			</Box>
			<Link
				as='button'
				size='small'
				text={strings.VIEW_FROM_SEATS.VIEW_FROM_SEAT}
				heavy
				underline={false}
				trailingIcon={
					<Icon
						svg={SvgChevronRight}
						height={12}
						width={12}
						strokeWidth={2}
						className={css({
							marginLeft: '-6px',
						})}
					/>
				}
			/>
		</Box>
	);
};

export default SeatViewCta;
