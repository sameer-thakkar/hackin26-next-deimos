import React from 'react';
import PropTypes from 'prop-types';
import { strings } from 'Constants/strings';
import { isValidAmount } from 'Utils/validationUtils';
import LSpan from '../core/common/localizedTags/localizedSpan';
import LH3 from '../core/common/localizedTags/localizedHeading3';
import LP from '../core/common/localizedTags/localizedParagraph';
import InputFieldValidated from './inputFieldValidated';
import Conditional from '../core/common/conditional';
import StringUtils from 'Utils/stringUtils';

const MicroauthVerification = props => {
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
							{StringUtils.capitalizeFirstLetter(
								strings.CMN_NOTE,
							)}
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
									scale={scale}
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

MicroauthVerification.propTypes = {
	microauthFailed: PropTypes.bool.isRequired,
	maxAttempts: PropTypes.number.isRequired,
	remainingAttempts: PropTypes.number.isRequired,
	isVerifying: PropTypes.bool.isRequired,
	handleBlur: PropTypes.func.isRequired,
	handleVerifyClick: PropTypes.func.isRequired,
	onChange: PropTypes.func.isRequired,
	onTextFieldFocus: PropTypes.func,
	microauthAmount: PropTypes.string,
	microauthDetails: PropTypes.object,
	autoFocus: PropTypes.bool,
};

export default MicroauthVerification;
