import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/router';

import { Box, Icon, Text } from '@headout/eevee';
import { Conditional } from '@headout/espeon/components/common/Conditional';
import ChevronRight from '@headout/onix/web/ui/chevron/stroke/ChevronRight';
import SvgShieldTickFilled from '@headout/onix/web/ui/fill/ShieldTickFilled';
import Clock from '@headout/onix/web/ui/stroke/Clock';
import Location from '@headout/onix/web/ui/stroke/Location';
import { css } from '@headout/pixie/css';

import { RnplVariantDescriptorIcon } from 'Assets/svg/rnpl';

import { useVariantDescriptors } from 'Hooks/useVariantDescriptors';
import { getHumanReadableDate } from 'Utils/dateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import VariantDescriptorsDetails from './variantDescriptorsDetails';

const rowStyles = css({
	display: 'flex',
	alignItems: 'center',
	gap: 'space.4',
});

const VariantDescriptors = ({
	tourId,
}: {
	tourId: string | number | null | undefined;
}) => {
	const intl = useIntlAdapter();
	const router = useRouter();
	const { lang = 'en' } =
		(router.query as { id: string; lang: string }) ?? {};
	const {
		durationDescriptor,
		cancellableUpToMinDate,
		servicePoints,
		cancellable,
		showRnplDescriptor,
		isPickupEnabled,
		showDurationDescriptor,
		showMeetingPointDescriptor,
	} = useVariantDescriptors({ tourId });

	const [isVariantDescriptorsOpen, setIsVariantDescriptorsOpen] =
		useState(false);

	const cancellableUpToDateString = useMemo(() => {
		if (!cancellableUpToMinDate) return null;
		return getHumanReadableDate(
			cancellableUpToMinDate,
			lang,
			'MMM DD, YYYY',
		);
	}, [cancellableUpToMinDate, lang]);

	const openDetails =
		showRnplDescriptor ||
		(servicePoints && servicePoints.length > 0) ||
		isPickupEnabled;

	const pickupDescriptor = isPickupEnabled
		? intl.t('PICKUP_AVAILABLE')
		: intl.t('MEETING_POINT');

	return (
		<>
			<Box
				as='ul'
				className={css({
					display: 'flex',
					flexDirection: 'column',
					gap: 'space.8',
					marginTop: '-space.6',
					paddingBottom: 'space.4',
					listStyle: 'none',
					gridTemplateRows: 'subgrid',
					cursor: openDetails ? 'pointer' : 'default',
				})}
				{...(openDetails && {
					onClick: () => setIsVariantDescriptorsOpen(true),
					role: 'button',
					tabIndex: 0,
				})}
			>
				{/* Cancellation Descriptor */}
				<Conditional if={Boolean(cancellable)}>
					<Box
						as='li'
						className={rowStyles}
						data-qa-marker='variant-descriptors-cancellation-descriptor'
					>
						<Icon
							svg={SvgShieldTickFilled}
							width={12}
							height={13}
							ariaLabel={intl.t('CANCEL_FREE')}
							className={css({
								color: 'semantic.surface.dark.success.1',
								marginTop: 'space.1',
							})}
						/>
						<Text
							as='span'
							color='semantic.text.grey.2'
							textStyle='ui.label.small'
						>
							<Text
								as='span'
								color='semantic.text.grey.2'
								textStyle='ui.label.small.heavy'
							>
								{intl.t('CANCEL_FREE')}
							</Text>
							<Conditional
								if={Boolean(cancellableUpToDateString)}
							>
								{` ${intl.t(
									'UNTIL',
								)} ${cancellableUpToDateString}`}
							</Conditional>
						</Text>
					</Box>
				</Conditional>

				{/* RNPL Descriptor */}
				<Conditional if={showRnplDescriptor}>
					<Box
						data-qa-marker='variant-descriptors-rnpl-descriptor'
						as='li'
						className={rowStyles}
					>
						<Icon
							svg={RnplVariantDescriptorIcon}
							width={12}
							height={12}
							className={css({
								marginTop: 'space.2',
							})}
							ariaLabel={intl.t(
								'RESERVE_NOW_PAY_LATER.BOOK_NOW_PAY_LATER',
							)}
						/>
						<Text
							as='span'
							color='semantic.text.grey.2'
							textStyle='ui.label.small'
						>
							{intl.t('RESERVE_NOW_PAY_LATER.BOOK_NOW_PAY_LATER')}
						</Text>
						<Icon
							svg={ChevronRight}
							width={12}
							height={12}
							ariaLabel={intl.t(
								'RESERVE_NOW_PAY_LATER.BOOK_NOW_PAY_LATER',
							)}
							className={css({
								marginLeft: '-space.4',
								marginTop: 'space.2',
							})}
						/>
					</Box>
				</Conditional>

				{/* Duration Descriptor */}
				<Conditional
					if={Boolean(durationDescriptor) && showDurationDescriptor}
				>
					<Box
						as='li'
						className={rowStyles}
						data-qa-marker='variant-descriptors-duration-descriptor'
					>
						<Icon
							svg={Clock}
							width={12}
							height={12}
							ariaLabel={intl.t('DURATION')}
							className={css({
								marginTop: 'space.1',
							})}
						/>
						<Text
							color='semantic.text.grey.2'
							textStyle='ui.label.small'
						>
							{durationDescriptor}
						</Text>
					</Box>
				</Conditional>

				{/* Meeting Points Descriptor */}
				<Conditional
					if={
						showMeetingPointDescriptor &&
						Boolean(
							(servicePoints && servicePoints.length > 0) ||
								isPickupEnabled,
						)
					}
				>
					<Box
						as='li'
						className={rowStyles}
						data-qa-marker='variant-descriptors-meeting-point-descriptor'
					>
						<Icon
							svg={Location}
							width={12}
							height={12}
							ariaLabel={pickupDescriptor}
							className={css({
								marginTop: 'space.1',
							})}
						/>
						<Text
							as='span'
							color='semantic.text.grey.2'
							textStyle='ui.label.small'
						>
							{pickupDescriptor}
						</Text>
						<Icon
							svg={ChevronRight}
							width={12}
							height={12}
							ariaLabel={pickupDescriptor}
							className={css({
								marginLeft: '-space.4',
								marginTop: 'space.2',
							})}
						/>
					</Box>
				</Conditional>
			</Box>
			{/* Details Modal / Swipesheet */}
			{typeof window !== 'undefined' &&
				openDetails &&
				createPortal(
					<VariantDescriptorsDetails
						open={isVariantDescriptorsOpen}
						onClose={() => {
							setIsVariantDescriptorsOpen(false);
						}}
						tourId={tourId ?? ''}
					/>,
					document.body,
				)}
		</>
	);
};

export default VariantDescriptors;
