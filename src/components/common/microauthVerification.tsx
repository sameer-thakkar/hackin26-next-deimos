import React from 'react';

import { capitalizeFirstLetter } from 'Utils/stringUtils';
import { isValidAmount } from 'Utils/validationUtils';

import { strings } from 'Constants/strings';

import LH3 from './localizedTags/localizedHeading3';
import LP from './localizedTags/localizedParagraph';
import LSpan from './localizedTags/localizedSpan';
import Conditional from './conditional';
import InputFieldValidated from './inputFieldValidated';

type Props = {
    microauthFailed?: boolean;
    maxAttempts?: number;
    remainingAttempts?: number;
    isVerifying?: boolean;
    handleBlur?: (...args: any[]) => any;
    handleVerifyClick?: (...args: any[]) => any;
    onChange?: (...args: any[]) => any;
    onTextFieldFocus?: (...args: any[]) => any;
    microauthAmount?: string;
    microauthDetails?: any;
    autoFocus?: boolean;
};

const MicroauthVerification =(props: Props) => {
	const {
		microauthFailed,
		microauthAmount,
		microauthDetails,
		handleBlur,
		handleVerifyClick,
		onTextFieldFocus,
		onChange,
		isVerifying,
		autoFocus,
		maxAttempts,
		remainingAttempts,
	} = props;

	const {
		id: microauthTransactionId,
		currencySymbol,
		scale,
	} = microauthDetails;

	return (

		<Conditional if={microauthTransactionId}>
			<div className='microauth-section'>
				{!microauthFailed ? (
					<div className='section-heading'>
						<LH3>
							{strings.MICROAUTH_PAGE.VERIFY_MICROAUTH.HEADING}
						</LH3>
					</div>
				) : (
					<div className='section-heading failed-heading'>
						<LH3>
							{
								strings.MICROAUTH_PAGE.VERIFY_MICROAUTH
									.FAIL_HEADING
							}
						</LH3>
					</div>
				)}
				{!microauthFailed ? (
					<div className='section-text'>
						<LSpan>
							{strings.MICROAUTH_PAGE.VERIFY_MICROAUTH.TEXT}
						</LSpan>
						<LP>
							{capitalizeFirstLetter(strings.CMN_NOTE)}
							&nbsp;
							{strings.MICROAUTH_PAGE.VERIFY_MICROAUTH.NOTE_TEXT}
						</LP>
					</div>
				) : (
					<div className='section-text'>
						<LSpan>
							{strings.MICROAUTH_PAGE.VERIFY_MICROAUTH.FAIL_TEXT}
						</LSpan>
					</div>
				)}


				<Conditional
// @ts-expect-error TS(2532): Object is possibly 'undefined'.
					if={!microauthFailed && remainingAttempts < maxAttempts}
				>
					<div className='section-heading failed-heading'>
						<LH3>
							{
								strings.MICROAUTH_PAGE.VERIFY_MICROAUTH
									.FAIL_HEADING
							}
						</LH3>
					</div>
				</Conditional>


				<Conditional if={!microauthFailed}>
					<div className='section-verify'>
						<div className='input-field-wrapper'>
							<div className='field-wrapper'>
								<InputFieldValidated
									className={'microauth-amount'}
									type={'number'}
									label={
										strings.MICROAUTH_PAGE.INPUT_SECTION
											.FIELD_TEXT
									}
									errorText={
										strings.MICROAUTH_PAGE.INPUT_SECTION
											.INVALID
									}
									value={microauthAmount}
// @ts-expect-error TS(2769): No overload matches this call.
									scale={scale}
// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
									onChange={value => onChange(value)}
									onTextFieldFocus={onTextFieldFocus}
									onBlur={handleBlur}
									autoFocus={autoFocus}
									forceValidate={true}
									validationFunc={isValidAmount}
									prefix={currencySymbol}
								/>
							</div>
						</div>
						{!isVerifying ? (
							<div
								className={'verification-button'}
								onClick={handleVerifyClick}
							>
								<LSpan>
									{
										strings.MICROAUTH_PAGE.INPUT_SECTION
											.BUTTON_TEXT
									}
								</LSpan>
							</div>
						) : (
							<div
								className={
									'verification-button verifying disabled'
								}
								onClick={handleVerifyClick}
							>
								<LSpan>
									{
										strings.MICROAUTH_PAGE.INPUT_SECTION
											.BUTTON_PROCESSING
									}
								</LSpan>
							</div>
						)}
					</div>

					<Conditional
// @ts-expect-error TS(2532): Object is possibly 'undefined'.
						if={!microauthFailed && remainingAttempts < maxAttempts}
					>
						<div>
							<LSpan>
								{strings.formatString(
									strings.MICROAUTH_PAGE.RETRY
										.ATTEMPTS_REMAINING_TEXT,
									remainingAttempts,
									maxAttempts,
								)}
							</LSpan>
						</div>
					</Conditional>
				</Conditional>
			</div>
		</Conditional>
	);
};

export default MicroauthVerification;
