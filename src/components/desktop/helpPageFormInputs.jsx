import React from 'react';
import PropTypes from 'prop-types';
import { Container, ContainerItem, FormElement, Input } from '@headout/aer';
import { HELP_PAGE } from 'Constants/constants';

const FormInputs = ({
	handleBlur,
	error,
	bookingIdExists,
	email,
	bookingId,
	handleInputChange,
	fullWidth,
}) => (
	<Container tailwind={!fullWidth ? 'pt-6' : 'pt-3'}>
		{bookingIdExists && (
			<ContainerItem width='1/3'>
				<FormElement title='Booking ID' size='full' tailwind='mr-6'>
					<Input
						color='teal'
						placeholder='XXXX-XXX'
						size='full'
						handleChange={val =>
							handleInputChange(val, HELP_PAGE.INPUT.BOOKINGID)
						}
						handleBlur={() => handleBlur(HELP_PAGE.INPUT.BOOKINGID)}
						value={bookingId}
					/>
				</FormElement>
			</ContainerItem>
		)}
		<ContainerItem width={fullWidth ? 'full' : '1/3'}>
			<FormElement title='Email' size='full'>
				<Input
					color='teal'
					isError={error}
					placeholder=''
					size='full'
					handleChange={val =>
						handleInputChange(val, HELP_PAGE.INPUT.EMAIL)
					}
					handleBlur={() => handleBlur(HELP_PAGE.INPUT.EMAIL)}
					value={email}
				/>
			</FormElement>
		</ContainerItem>
	</Container>
);

FormInputs.propTypes = {
	handleBlur: PropTypes.func,
	error: PropTypes.object,
	bookingIdExists: PropTypes.bool,
	email: PropTypes.string,
	bookingId: PropTypes.string,
	handleInputChange: PropTypes.func,
};

export default FormInputs;
