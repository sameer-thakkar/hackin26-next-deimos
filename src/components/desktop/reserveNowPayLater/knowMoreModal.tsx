import type { ReactElement } from 'react';
// eslint-disable-next-line no-restricted-imports
import styled from 'styled-components';

import { css } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import DangerousHTML from 'Components/common/dangerousHTML';
import SlimModal, { ModalWrapper } from 'Components/desktop/genericSlimModal';

import {
	Close,
	Trust,
	WalletClosed,
	WalletLarge,
	WalletOpen,
} from 'Assets/svg/rnpl';

import { useBodyScrollLock } from 'Hooks/useBodyScrollLock';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';

const Layout = styled.div`
	${ModalWrapper} {
		background-color: ${colors.WHITE};
		padding: 20px;
	}
`;

const headingLayout = css({
	display: 'flex',
	flexDirection: 'column',
	gap: 'space.4',
});

const headingSubLayout = css({
	display: 'flex',
	justifyContent: 'space-between',
	alignItems: 'flex-start',
});

const detailsContainer = css({
	display: 'flex',
	gap: 'space.12',

	'& > div:first-child': {
		position: 'relative',
	},
});

const detailsLayout = css({
	display: 'flex',
	flexDirection: 'column',
	gap: 'space.20',
});

const iconConnectorEl = css({
	position: 'absolute',
	zIndex: '-1',
	left: '13.7px',
	borderLeft: '2px solid rgba(190, 239, 249, 1)',
	height: '100%',
	top: '26px',
});

const noteLayout = css({
	display: 'flex',
	flexDirection: 'column',
	gap: 'space.4',
	padding: 'space.12',
	backgroundColor: 'rgba(255, 248, 229, 1)',
	borderRadius: '8px',
});

const Header = ({ onClose }: { onClose: () => void }) => (
	<div className={headingLayout}>
		<div className={headingSubLayout}>
			<div>
				<WalletLarge />
			</div>
			<button onClick={onClose}>
				<Close />
			</button>
		</div>
		<div
			className={css({
				display: 'flex',
				flexDirection: 'column',
				gap: 'space.2',
			})}
		>
			<div
				className={css({
					textStyle: 'Semantics/Heading/Medium',
					color: 'rgba(0, 68, 82, 1)',
				})}
			>
				{strings.RESERVE_NOW_PAY_LATER.BOOK_NOW_PAY_LATER}
			</div>
		</div>
	</div>
);

const DetailsInfo = ({
	heading,
	details,
	icon,
	svgConnecterEnabled = true,
}: {
	heading: string;
	details: string;
	icon: ReactElement;
	svgConnecterEnabled?: boolean;
}) => (
	<div className={detailsContainer}>
		<div>
			{icon}
			<Conditional if={svgConnecterEnabled}>
				<div className={iconConnectorEl} />
			</Conditional>
		</div>
		<div className={headingLayout}>
			<div
				className={css({
					textStyle: 'Semantics/Subheading/Large',
					color: 'rgba(34, 34, 34, 1)',
				})}
			>
				{heading}
			</div>
			<div
				className={css({
					textStyle: 'Semantics/Para/Regular',
					color: 'rgba(68, 68, 68, 1)',
				})}
			>
				{details}
			</div>
		</div>
	</div>
);

export const Details = ({
	cancellationText,
	cancellableUpto,
}: {
	cancellationText: string;
	cancellableUpto: number | null;
}) => (
	<div className={detailsLayout}>
		<DetailsInfo
			heading={strings.RESERVE_NOW_PAY_LATER.PAY_NOTHING_TODAY}
			details={strings.RESERVE_NOW_PAY_LATER.PAY_NOTHING_TODAY_DESC}
			icon={<WalletClosed />}
			key={strings.RESERVE_NOW_PAY_LATER.PAY_NOTHING_TODAY}
		/>
		<DetailsInfo
			heading={strings.RESERVE_NOW_PAY_LATER.CANCEL_FREE}
			details={
				cancellableUpto
					? strings.formatString(
							strings.RESERVE_NOW_PAY_LATER.CANCEL_FREE_DETAIL,
							cancellationText,
					  )
					: strings.RESERVE_NOW_PAY_LATER.BEFORE_THE_EXPERIENCE
			}
			icon={<Trust />}
			key={strings.RESERVE_NOW_PAY_LATER.CANCEL_FREE}
		/>
		<DetailsInfo
			heading={strings.RESERVE_NOW_PAY_LATER.PAY_LATER}
			details={strings.RESERVE_NOW_PAY_LATER.PAY_LATER_DETAIL}
			icon={<WalletOpen />}
			key={strings.RESERVE_NOW_PAY_LATER.PAY_LATER}
			svgConnecterEnabled={false}
		/>
	</div>
);

export const KnowMoreModal = ({
	onClose,
	cancellationText,
	cancellableUpto,
}: {
	cancellationText: string;
	onClose: () => void;
	cancellableUpto: number | null;
}) => {
	useBodyScrollLock(true);
	return (
		<Layout>
			<SlimModal onClose={onClose} width='446px'>
				<div
					className={css({
						display: 'flex',
						flexDirection: 'column',
						gap: 'space.16',
					})}
				>
					<div
						className={css({
							display: 'flex',
							flexDirection: 'column',
							gap: 'space.12',
						})}
					>
						<Header onClose={onClose} />
						<div
							className={css({
								borderBottom:
									'1px solid rgba(240, 240, 240, 1)',
							})}
						/>
						<Details
							cancellationText={cancellationText}
							cancellableUpto={cancellableUpto}
						/>
					</div>
					<div className={noteLayout}>
						<div
							className={css({
								textStyle: 'Semantics/UI Label/Medium (Heavy)',
								color: 'rgba(34, 34, 34, 1)',
							})}
						>{`${strings.RESERVE_NOW_PAY_LATER.NOTE}:`}</div>
						<div
							className={css({
								textStyle: 'Semantics/UI Label/Regular',
								color: 'rgba(68, 68, 68, 1)',

								'& strong': {
									textStyle:
										'Semantics/UI Label/Regular (Heavy)',
								},
							})}
						>
							<DangerousHTML
								html={strings.RESERVE_NOW_PAY_LATER.NOTE_DETAIL}
							/>
						</div>
					</div>
				</div>
			</SlimModal>
		</Layout>
	);
};
