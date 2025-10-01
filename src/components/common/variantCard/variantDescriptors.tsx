import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import { strings } from '@headout/aqua';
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
import { checkSelectPageExperimentEligibility } from 'Utils/select';
import { getProduct } from 'Utils/stateUtils';

import { getExperiment } from 'Reducers/experiments';

import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';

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
	const router = useRouter();
	const { id, lang = 'en' } =
		(router.query as { id: string; lang: string }) ?? {};
	const {
		durationDescriptor,
		cancellableUpToMinDate,
		servicePoints,
		cancellable,
		showRnplDescriptor,
		isPickupEnabled,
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

	const showVariantDescriptors = useSelector(
		state =>
			!checkSelectPageExperimentEligibility({
				product: getProduct(state, id),
				currentUrl: router.asPath,
			}) &&
			getExperiment(
				state,
				EXPERIMENT_NAMES.VARIANT_DESCRIPTORS_EXPERIMENT,
			) === VARIANTS.TREATMENT,
	);

	const pickupDescriptor = isPickupEnabled
		? strings?.PICKUP_AVAILABLE
		: strings?.MEETING_POINT;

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
				<Conditional
					if={Boolean(cancellable) && showVariantDescriptors}
				>
					<Box as='li' className={rowStyles}>
						<Icon
							svg={SvgShieldTickFilled}
							width={12}
							height={13}
							ariaLabel={strings?.CANCEL_FREE}
							className={css({
								color: 'semantic.surface.dark.success.1',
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
								{strings?.CANCEL_FREE}
							</Text>
							<Conditional
								if={Boolean(cancellableUpToDateString)}
							>
								{` ${strings?.UNTIL} ${cancellableUpToDateString}`}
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
								marginTop: 'space.3',
							})}
							ariaLabel={
								strings?.RESERVE_NOW_PAY_LATER
									?.BOOK_NOW_PAY_LATER
							}
						/>
						<Text
							as='span'
							color='semantic.text.grey.2'
							textStyle='ui.label.small'
						>
							{strings?.RESERVE_NOW_PAY_LATER?.BOOK_NOW_PAY_LATER}
						</Text>
						<Icon
							svg={ChevronRight}
							width={12}
							height={12}
							ariaLabel={
								strings?.RESERVE_NOW_PAY_LATER
									?.BOOK_NOW_PAY_LATER
							}
							className={css({
								marginLeft: '-space.4',
							})}
						/>
					</Box>
				</Conditional>

				{/* Duration Descriptor */}
				<Conditional
					if={Boolean(durationDescriptor) && showVariantDescriptors}
				>
					<Box as='li' className={rowStyles}>
						<Icon
							svg={Clock}
							width={12}
							height={12}
							ariaLabel={strings?.DURATION}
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
						Boolean(
							(servicePoints && servicePoints.length > 0) ||
								isPickupEnabled,
						) && showVariantDescriptors
					}
				>
					<Box as='li' className={rowStyles}>
						<Icon
							svg={Location}
							width={12}
							height={12}
							ariaLabel={pickupDescriptor}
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
							})}
						/>
					</Box>
				</Conditional>
			</Box>
			{/* Details Modal / Swipesheet */}
			{typeof window !== 'undefined' &&
				(showVariantDescriptors || showRnplDescriptor) &&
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
