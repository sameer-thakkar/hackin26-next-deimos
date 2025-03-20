import { css, cx } from '@headout/pixie/css';

import RenderOneOf from 'Components/common/renderOneOf';

import { Chevron, ChevronSmall, Wallet, WalletMedium } from 'Assets/svg/rnpl';

import { useRnpl } from 'Hooks/reserveNowPayLater/useRnpl';

import { strings } from 'Constants/strings';

const layoutStyle = css({
	padding: 'space.16',
	borderRadius: 12,
	display: 'flex',
	gap: 'space.12',
	backgroundColor: 'rgba(214, 248, 255, 0.4)',
});

const layoutMobile = css({
	marginLeft: 'space.24',
	marginRight: 'space.24',
	padding: 'space.12',
	backgroundColor: 'rgba(214, 248, 255, 0.4)',
	display: 'flex',
	gap: 'space.6',
	borderRadius: 12,
});

const knowMoreButton = css({
	textStyle: 'Semantics/UI Label/Medium (Heavy)',
	color: 'rgba(68, 68, 68, 1)',
	display: 'flex',
	gap: 'space.2',
	alignItems: 'center',

	'& .chevron-container': {
		marginTop: '2px',
	},
});

const knowMoreButtonMobile = cx(
	knowMoreButton,
	css({
		textStyle: 'Semantics/UI Label/Small (Heavy) !important',
		gap: 'space.2 !important',
	}),
);

export const RnplBanner = ({
	openKnowMoreModal,
	isMobile,
}: {
	openKnowMoreModal: () => void;
	isMobile?: boolean;
}) => {
	const { getCanellationText, cancellableUpto } = useRnpl();

	return (
		<div className={isMobile ? layoutMobile : layoutStyle}>
			<div>
				<RenderOneOf positionalConditions={[!!isMobile]}>
					<WalletMedium />
					<Wallet />
				</RenderOneOf>
			</div>
			<div
				className={css({
					display: 'flex',
					flexDirection: 'column',
					gap: isMobile ? 'space.2' : 'space.4',
				})}
			>
				<div
					className={css({
						textStyle: isMobile
							? 'Semantics/Heading/Small'
							: 'Semantics/Heading/Regular',
						color: 'rgba(0, 68, 82, 1)',
					})}
				>
					{strings.RESERVE_NOW_PAY_LATER.BOOK_NOW_PAY_LATER}
				</div>
				<div
					className={css({
						textStyle: isMobile
							? 'Semantics/Para/Small'
							: 'Semantics/Para/Medium',
						color: 'rgba(68, 68, 68, 1)',
					})}
				>
					{cancellableUpto
						? strings.formatString(
								strings.RESERVE_NOW_PAY_LATER.LAST_DATE,
								getCanellationText(),
						  )
						: strings.RESERVE_NOW_PAY_LATER.CANCEL_ANYTIME}
				</div>
				<button
					className={isMobile ? knowMoreButtonMobile : knowMoreButton}
					onClick={() => {
						openKnowMoreModal();
					}}
				>
					<div>{strings.RESERVE_NOW_PAY_LATER.KNOW_MORE}</div>
					<div className='chevron-container'>
						<RenderOneOf positionalConditions={[!!isMobile]}>
							<ChevronSmall />
							<Chevron />
						</RenderOneOf>
					</div>
				</button>
			</div>
		</div>
	);
};
