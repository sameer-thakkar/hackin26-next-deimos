import React from 'react';
import PropTypes from 'prop-types';
import FormInputs from './helpPageFormInputs';
import FormRadios from './../../common/helpPage/helpPageFormRadios';
import EmbedSvg from '../../core/common/embedSVG';

const UserForm = props => {
	const {
		handleSubmit,
		bookingIdExists,
		handleHelperLineClick,
		error,
		userValidated,
		handleRadioClick,
		selectedFlow,
		submitButtonText,
		helperLineText,
		handleBlur,
		email,
		bookingId,
		handleInputChange,
	} = props;
	return (
		<>
			{userValidated ? (
				<FormRadios
					handleRadioClick={e => handleRadioClick(e)}
					checkedRadio={selectedFlow}
				/>
			) : (
				<FormInputs
					error={error}
					handleInputChange={(value, component) =>
						handleInputChange(value, component)
					}
					handleBlur={component => handleBlur(component)}
					bookingIdExists={bookingIdExists}
					email={email}
					bookingId={bookingId}
				/>
			)}
			<div className={`help-form-btn-wrapper`}>
				<button
					className={`modify-booking-cta ${
						userValidated ? `mt-32` : `mt-56`
					}`}
					onClick={handleSubmit}
				>
					{submitButtonText}
				</button>
				<button
					className='modify-booking-line-cta'
					onClick={handleHelperLineClick}
				>
					{helperLineText}
				</button>
			</div>
		</>
	);
};

UserForm.propTypes = {
	handleBlur: PropTypes.func.isRequired,
	handleSubmit: PropTypes.func.isRequired,
	error: PropTypes.object.isRequired,
	bookingIdExists: PropTypes.bool.isRequired,
	handleHelperLineClick: PropTypes.func.isRequired,
	userValidated: PropTypes.bool.isRequired,
	handleRadioClick: PropTypes.func.isRequired,
	selectedFlow: PropTypes.string.isRequired,
	submitButtonText: PropTypes.string.isRequired,
	helperLineText: PropTypes.string.isRequired,
	email: PropTypes.string.isRequired,
	bookingId: PropTypes.string.isRequired,
	handleInputChange: PropTypes.func.isRequired,
};

const Form = props => {
	const { userNeedsHelp, errorMessage, handleHappyToHelpClick } = props;
	const tourListPageSVG = require('../../../../static/svg/tour-list-page.svg');
	return (
		<section className='help-form-wrapper'>
			<div className={`form-wrapper`}>
				<section className='help-page-heading'>
					<h2>Hi, have an existing reservation?</h2>
					<span className='error-message'>{errorMessage}</span>
				</section>
				{userNeedsHelp ? (
					<UserForm {...props} />
				) : (
					<button
						className={`modify-booking-line-cta bold-line-cta`}
						onClick={handleHappyToHelpClick}
					>
						{`We're happy to help`}
						<EmbedSvg
							path={tourListPageSVG}
							symbolID='down-no-tail-arrow'
						/>
					</button>
				)}
			</div>
		</section>
	);
};

Form.propTypes = {
	errorMessage: PropTypes.string.isRequired,
	userNeedsHelp: PropTypes.bool.isRequired,
	handleHappyToHelpClick: PropTypes.func.isRequired,
};

export default Form;
