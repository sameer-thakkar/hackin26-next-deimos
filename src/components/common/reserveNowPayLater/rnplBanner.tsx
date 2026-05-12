import { useMemo, useState } from 'react';

import { css, cx } from '@headout/pixie/css';

import { KnowMoreSwipeSheet as MobileKnowMoreSwipeSheet } from 'Containers/mobile/reserveNowPayLater/knowMoreSwipeheet';

import RenderOneOf from 'Components/common/renderOneOf';
import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';
import { KnowMoreModal } from 'Components/desktop/reserveNowPayLater/knowMoreModal';

import { Chevron, ChevronSmall, Wallet, WalletMedium } from 'Assets/svg/rnpl';

import { useRnpl } from 'Hooks/reserveNowPayLater/useRnpl';
import { useVariantDescriptors } from 'Hooks/useVariantDescriptors';
import { trackEvent } from 'Utils/analytics';
import { getDurationInHours } from 'Utils/dateUtils';
import PlatformUtils from 'Utils/platformUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

const layoutStyle = (isNewSelectPage?: boolean) =>
	css({
		padding: 'space.16',
		borderRadius: 12,
		display: 'flex',
		gap: 'space.12',
		backgroundColor: 'rgba(214, 248, 255, 0.4)',
		...(isNewSelectPage && {
			marginTop: 'space.24',
		}),
	});

const layoutMobile = (isNewSelectPage?: boolean) =>
	css({
		padding: 'space.12',
		backgroundColor: 'rgba(214, 248, 255, 0.4)',
		display: 'flex',
		gap: 'space.6',
		borderRadius: 12,
		...(isNewSelectPage && {
			marginTop: 'space.24',
			marginLeft: 'space.16',
			marginRight: 'space.16',
		}),
	});

const knowMoreButton = css({
	textStyle: 'ui.label.medium.heavy',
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
		textStyle: 'ui.label.small.heavy !important',
		gap: 'space.2 !important',
	}),
);

export const RnplBanner = ({
	isNewSelectPage,
}: {
	isNewSelectPage?: boolean;
}) => {
	const intl = useIntlAdapter();
	const { selectedTourId } = useBookingState();
	const { showRnplDescriptor, cancellableUpToMax } = useVariantDescriptors({
		tourId: selectedTourId,
	});
	const cancellableUpToHours = useMemo(() => {
		if (!cancellableUpToMax && cancellableUpToMax !== 0) return 0;
		const durationInHours = getDurationInHours(cancellableUpToMax);
		if (typeof durationInHours !== 'number') return 0;
		return durationInHours;
	}, [cancellableUpToMax]);

	const { pricePayableToday, hasSingleVariant } = useRnpl(true);

	const isMobile = !PlatformUtils.isDesktop();

	const [isKnowMoreOpen, setIsKnowMoreOpen] = useState(false);

	if (!hasSingleVariant || !showRnplDescriptor) {
		return null;
	}

	const handleClose = () => {
		trackEvent({
			eventName: 'Select Page Drawer Closed',
			'Drawer Type': 'BNPL Know More',
		});
		setIsKnowMoreOpen(false);
	};

	return (
		<>
			<div
				className={
					isMobile
						? layoutMobile(isNewSelectPage)
						: layoutStyle(isNewSelectPage)
				}
			>
				<div>
					<RenderOneOf positionalConditions={[!!isMobile, true]}>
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
								? 'heading.small'
								: 'heading.regular',
							color: 'rgba(0, 68, 82, 1)',
						})}
					>
						{intl.t('RESERVE_NOW_PAY_LATER.BOOK_NOW_PAY_LATER')}
					</div>
					<div
						className={css({
							textStyle: isMobile ? 'para.small' : 'para.medium',
							color: 'rgba(68, 68, 68, 1)',
						})}
					>
						{intl.formatMessage(
							'RESERVE_NOW_PAY_LATER.CANCEL_BEFORE',
							cancellableUpToHours,
						)}
					</div>
					<button
						className={
							isMobile ? knowMoreButtonMobile : knowMoreButton
						}
						onClick={() => {
							trackEvent({
								eventName: 'Select Page Drawer Open',
								'Drawer Type': 'BNPL Know More',
								'Opened Via': 'RNPL Banner',
							});
							setIsKnowMoreOpen(true);
						}}
					>
						<div>{intl.t('RESERVE_NOW_PAY_LATER.KNOW_MORE')}</div>
						<div className='chevron-container'>
							<RenderOneOf positionalConditions={[!!isMobile]}>
								<ChevronSmall />
								<Chevron />
							</RenderOneOf>
						</div>
					</button>
				</div>
			</div>

			<RenderOneOf positionalConditions={[!isMobile, !!isMobile]}>
				{isKnowMoreOpen ? (
					<KnowMoreModal
						onClose={handleClose}
						pricePayableToday={pricePayableToday}
						cancellationText={cancellableUpToHours}
					/>
				) : null}
				<MobileKnowMoreSwipeSheet
					isOpen={isKnowMoreOpen}
					onClose={handleClose}
					cancellationText={cancellableUpToHours}
				/>
			</RenderOneOf>
		</>
	);
};
