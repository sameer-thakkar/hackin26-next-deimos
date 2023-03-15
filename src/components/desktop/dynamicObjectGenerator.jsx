/* Node Dependencies */
import React from 'react';
import styled from 'styled-components';
/* Utils */
import {
	defaultBiLinkConfig,
	modifyBiLinkState,
} from 'Utils/biLinkHelperUtils';
/* Typography */
import fonts from 'Static/typography/fonts';
import colors from 'Static/typography/colors';

/* Styled Components */
const MainContainer = styled.div`
	display: flex;
	flex-direction: column;
	width: 100%;
	height: 60vh;
	overflow: scroll;
	border: 1px solid ${colors.GREY.E2};

	&::-webkit-scrollbar {
		display: none;
	}
`;

const RowContainer = styled.div`
	display: flex;
	flex: 1;
	height: fit-content;

	&:nth-child(even) {
		background: ${colors.GREY.F7};
	}

	&.header-row {
		input {
			font-size: 1.6em;
			font-family: ${fonts.GRAPHIK};
			font-weight: ${fonts.FONT_WEIGHT.BOLD};
		}

		span {
			font-size: 1.6em;
			font-family: ${fonts.GRAPHIK};
			font-weight: ${fonts.FONT_WEIGHT.BOLD};
			color: ${colors.GREY['44']};
			margin: 1em;
		}
	}

	.inputField {
		margin: 1em;
		width: 100%;
		border: 1px solid ${colors.GREY.E2};
		border-radius: 4px;
		font-size: 1.4em;
		padding: 0.4em 1em;
		font-family: ${fonts.AVENIR};
		font-weight: ${fonts.FONT_WEIGHT.MEDIUM};
		color: ${colors.GREY['44']};

		&::placeholder {
			color: ${colors.GREY['44']};
		}

		&:focus {
			outline: none;
			background: ${colors.WHITE};

			&::placeholder {
				color: ${colors.GREY['9F']};
			}
		}
	}

	.descriptionInput {
		border: none;
	}
`;

const CheckBoxContainer = styled.div`
	flex: 1.5;
	display: flex;
	border-bottom: 1px solid ${colors.GREY.E2};
	justify-content: center;
	align-items: center;
`;

const ValueContainer = styled.div`
	flex: 2;
	display: flex;
	border-bottom: 1px solid ${colors.GREY.E2};
	justify-content: center;
	align-items: center;

	select {
		margin: 1em;
		width: 100%;
		border: 1px solid ${colors.GREY.E2};
		border-radius: 4px;
		font-size: 1.4em;
		padding: 0.4em 1em;
		font-family: ${fonts.AVENIR};
		font-weight: ${fonts.FONT_WEIGHT.MEDIUM};
		color: ${colors.GREY['44']};
		-webkit-appearance: none;
		-moz-appearance: none;
		text-align-last: center;

		&:focus {
			outline: none;
		}
	}

	select::-ms-expand {
		display: none;
	}
`;

const KeyContainer = styled.div`
	flex: 2;
	display: flex;
	border-bottom: 1px solid ${colors.GREY.E2};
	justify-content: center;
	align-items: center;
`;

const DescriptionContainer = styled.div`
	flex: 3;
	display: flex;
	border-bottom: 1px solid ${colors.GREY.E2};
	justify-content: center;
	align-items: center;
`;

const HeaderRow = () => (
	<RowContainer className={'header-row'}>
		<CheckBoxContainer>
			<span className='text'>ENABLE</span>
		</CheckBoxContainer>
		<KeyContainer>
			<span className='text'>KEY</span>
		</KeyContainer>
		<ValueContainer>
			<span className='text'>VALUE</span>
		</ValueContainer>
		<DescriptionContainer>
			<span className='text'>DESCRIPTION</span>
		</DescriptionContainer>
	</RowContainer>
);

const Row = ({
	keyProp,
	description,
	header,
	type,
	options,
	isRequired,
	setBiLinkObject,
	biLinkObject,
}) => {
	const value = biLinkObject?.find(
		({ keyProp: keyValue }) => keyValue === keyProp,
	)['valueProp'];
	const enabled = biLinkObject?.find(
		({ keyProp: keyValue }) => keyValue === keyProp,
	)['enabled'];
	const onChangeInput = e => {
		const newStateObj = [
			...modifyBiLinkState(keyProp, e.target.value, biLinkObject, false),
		];
		setBiLinkObject(newStateObj);
	};
	const onChangeEnableInput = e => {
		const newStateObj = [
			...modifyBiLinkState(
				keyProp,
				e.target.value !== 'true',
				biLinkObject,
				true,
			),
		];
		setBiLinkObject(newStateObj);
	};
	const onChangeCheckBoxInput = e => {
		const newStateObj = [
			...modifyBiLinkState(
				keyProp,
				e.target.value !== 'true',
				biLinkObject,
				false,
			),
		];
		setBiLinkObject(newStateObj);
	};
	const valueInputBox = () => {
		switch (type) {
			case 'input':
				return (
					<input
						type='text'
						value={value}
						className={'inputField'}
						onChange={onChangeInput}
					/>
				);
			case 'checkbox':
				return (
					<input
						type='checkbox'
						onChange={onChangeCheckBoxInput}
						value={value}
						checked={value}
					/>
				);
			case 'dropdown':
				return (
					<select
						name='dropDown'
						id={keyProp}
						onChange={onChangeInput}
					>
						{options.map(option => (
							<option
								value={option}
								key={option}
							>{`${option}`}</option>
						))}
					</select>
				);
			default:
				return (
					<input
						type='text'
						value={value}
						className={'inputField'}
						onChange={onChangeInput}
					/>
				);
		}
	};

	return (
		<RowContainer className={`${header ? 'header-row' : ''}`}>
			<CheckBoxContainer>
				{header ? (
					<span className='text'>ENABLE</span>
				) : (
					<>
						{!isRequired ? (
							<input
								type='checkbox'
								checked={enabled}
								value={enabled}
								onChange={onChangeEnableInput}
							/>
						) : null}
					</>
				)}
			</CheckBoxContainer>
			<KeyContainer>
				{header ? (
					<span className='text'>KEY</span>
				) : (
					<input
						type='text'
						value={keyProp}
						className={'inputField'}
						disabled
					/>
				)}
			</KeyContainer>
			<ValueContainer>
				{header ? <span className='text'>VALUE</span> : valueInputBox()}
			</ValueContainer>
			<DescriptionContainer>
				{header ? (
					<span className='text'>DESCRIPTION</span>
				) : (
					<span className='inputField descriptionInput'>
						{description}
					</span>
				)}
			</DescriptionContainer>
		</RowContainer>
	);
};

const DynamicObjectGenerator = ({ setBiLinkObject, biLinkObject }) => {
	return (
		<MainContainer>
			<HeaderRow />
			{defaultBiLinkConfig.map(
				({ keyProp, description, type, options, isRequired }) => (
					<Row
						key={keyProp}
						keyProp={keyProp}
						description={description}
						type={type}
						isRequired={isRequired}
						options={options}
						biLinkObject={biLinkObject}
						setBiLinkObject={setBiLinkObject}
					/>
				),
			)}
		</MainContainer>
	);
};

export default DynamicObjectGenerator;
