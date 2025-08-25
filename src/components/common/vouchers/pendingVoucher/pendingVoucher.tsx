import React from 'react';
import Image from 'next/image';
import dayjs from 'dayjs';

import type { IRedemptionInstruction } from '@headout/aqua';
import {
	RedemptionGeneralInstructions,
	RedemptionLocation,
} from '@headout/aqua';
import { Box, Text } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import Logo from 'Containers/common/logo';

import Conditional from 'Components/common/conditional';
import HelpSection from 'Components/common/helpSection/helpSection';
import { NewLH1 } from 'Components/common/localizedTags/localizedHeading1';
import { NewLH2 } from 'Components/common/localizedTags/localizedHeading2';
import { NewLH3 } from 'Components/common/localizedTags/localizedHeading3';
import { NewLP } from 'Components/common/localizedTags/localizedParagraph';
import RedemptionInstruction from 'Components/common/redemptionInstructions/redemptionInstruction';

import { InfoIcon } from 'Assets/svg/infoIcon';

import { strings } from 'Constants/strings';

import { AdditionalInformation } from '../voucher/AdditionalInformation';
import { ImageViewer } from '../voucher/imageViewer';
import type { TVoucherData } from '../voucher/interface';
import VoucherSection from '../voucher/voucherSection';

import { PendingVoucherContainer } from './styles';

interface IPendingVoucher extends TVoucherData {
	language: string;
}

export default function PendingVoucher({
	bookingDetails,
	language,
}: Pick<IPendingVoucher, 'bookingDetails' | 'language'>) {
	const {
		extraInformationHtml,
		bookingID,
		tour,
		comboProduct,
		tourStartTime,
		tourDate,
		vendor,
		redemptionInstructionV2,
		additionalInfo,
	} = bookingDetails;

	const displayTourName = comboProduct
		? tour?.parentTourGroupName
		: tour?.tourGroupName;

	const hasStructuredRedemptionInstruction = !!redemptionInstructionV2;

	return (
		<PendingVoucherContainer>
			<Box className='flex-container' pb='24px'>
				{/* @ts-expect-error TS(2739): Type '{ clickUrl: string; }' is missing the follow... Remove this comment to see the full error message */}
				<Logo clickUrl={'/'} />
			</Box>
			<div className=''>
				<div className='flex-container'>
					<NewLH3
						testId='qaid-booking-id'
						textStyle={'tags.hairlineRegular'}
						className={css({ fontSize: '12px' })}
					>
						{strings.VOUCHER.BOOKING_ID} {bookingID}
					</NewLH3>
					{vendor.imageUrl && (
						<div className=''>
							<Image
								src={vendor.imageUrl}
								alt='Vendor Logo'
								width={124}
								height={72}
								data-testid='qaid-vendor-logo'
							/>
						</div>
					)}
				</div>
				<NewLH2
					data-testid='qaid-tour-group-heading'
					textStyle='subheading.large'
					color='semantic.text.grey.1'
					className={css({ fontSize: '16px', marginTop: '12px' })}
				>
					{displayTourName}
				</NewLH2>
				<Text
					mt='space.4'
					textStyle={'para.regular'}
					color='semantic.text.grey.2'
					data-testid='qaid-tour-name'
					className={css({ fontSize: '14px' })}
				>
					{tourDate ? dayjs(tourDate).format('MMM DD, YYYY') : ''},{' '}
					{tourStartTime
						? dayjs(`${tourDate} ${tourStartTime}`).format('hh:mma')
						: ''}
				</Text>
			</div>
			<div data-testid='qaid-status-container' className='status'>
				<div>
					<InfoIcon data-testid='qaid-info-icon' />
				</div>
				<div>
					<NewLH3
						testId='qaid-pending-status'
						className='callout-heading'
					>
						{strings.VOUCHER.PENDING.STATUS_PENDING}
					</NewLH3>
					<NewLP testId='qaid-reservation-progress'>
						{strings.VOUCHER.PENDING.RESERVATION_UNDER_PROGRESS}
					</NewLP>
					<NewLP testId='qaid-kindly-refresh'>
						{strings.VOUCHER.PENDING.KINDLY_REFRESH}
					</NewLP>
				</div>
			</div>

			<hr />

			{!hasStructuredRedemptionInstruction ? (
				<>
					<NewLH1
						testId='qaid-important-instructions'
						textStyle='heading.medium'
						color='semantic.text.grey.1'
						mb={'space.8'}
					>
						{strings.VOUCHER.IMPORTANT_INSTRUCTIONS}
					</NewLH1>
					<Box mt='20px'>
						<RedemptionInstruction data={extraInformationHtml} />
					</Box>
				</>
			) : null}

			{hasStructuredRedemptionInstruction ? (
				<>
					<NewLH1
						data-testid='qaid-general-instructions-heading'
						textStyle='heading.medium'
						color='semantic.text.grey.1'
					>
						{strings.MTICKETS.GENERAL_INSTRUCTIONS}
					</NewLH1>
					<Box
						mt='20px'
						data-testid='qaid-redemption-general-instructions'
					>
						{redemptionInstructionV2?.instructions ? (
							<RedemptionGeneralInstructions
								{...redemptionInstructionV2.instructions}
							/>
						) : null}
					</Box>
					<hr />
					<NewLH1
						testId='qaid-redemption-location-heading'
						textStyle='heading.medium'
						color='semantic.text.grey.1'
						mb={'space.8'}
					>
						{strings.MTICKETS.LOCATION_TITLE}
					</NewLH1>
					<Box mt='20px' data-testid='qaid-redemption-location'>
						<RedemptionLocation
							addresses={
								redemptionInstructionV2?.optionAddress as IRedemptionInstruction['optionAddress']
							}
							ImageViewer={ImageViewer}
							isHostedRedemptionType={
								redemptionInstructionV2?.instructions
									?.redemptionType === 'HOSTED'
							}
						/>
						<Conditional if={!!additionalInfo}>
							<VoucherSection
								title={strings.MTICKETS.ADDITIONAL_INFORMATION}
								headingTestId={
									'qaid-additiona-information-heading'
								}
								contentTestId={'qaid-additional-information'}
							>
								<AdditionalInformation
									additionalInformation={additionalInfo}
								/>
							</VoucherSection>
						</Conditional>
					</Box>
				</>
			) : null}
			<HelpSection className='voucher-pending-note' language={language} />
		</PendingVoucherContainer>
	);
}
