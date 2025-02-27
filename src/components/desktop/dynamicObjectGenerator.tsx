import type { ChangeEventHandler } from 'react';
import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { Checkbox } from '@headout/eevee';

import {
	defaultBiLinkConfig,
	modifyBiLinkState,
} from 'Utils/biLinkHelperUtils';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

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
			font-size: 1rem;
			font-family: ${fonts.GRAPHIK};
			font-weight: ${fonts.FONT_WEIGHT.BOLD};
		}

		span {
			font-size: 1rem;
			font-family: ${fonts.GRAPHIK};
			font-weight: ${fonts.FONT_WEIGHT.BOLD};
			color: ${colors.GREY['44']};
			margin: 0.625rem;
		}
	}

	.inputField {
		margin: 0.625rem;
		width: 100%;
		border: 1px solid ${colors.GREY.E2};
		border-radius: 4px;
		font-size: 0.875rem;
		padding: 0.25rem 0.625rem;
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
		margin: 0.625rem;
		width: 100%;
		border: 1px solid ${colors.GREY.E2};
		border-radius: 4px;
		font-size: 0.875rem;
		padding: 0.25rem 0.625rem;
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
}: any) => {
	const value = biLinkObject?.find(
		// @ts-expect-error TS(7031): Binding element 'keyValue' implicitly has an 'any'... Remove this comment to see the full error message
		({ keyProp: keyValue }) => keyValue === keyProp,
	)['valueProp'];
	const enabled = biLinkObject?.find(
		// @ts-expect-error TS(7031): Binding element 'keyValue' implicitly has an 'any'... Remove this comment to see the full error message
		({ keyProp: keyValue }) => keyValue === keyProp,
	)['enabled'];

	const onChangeInput: ChangeEventHandler = e => {
		const newStateObj = [
			// @ts-ignore
			...modifyBiLinkState(keyProp, e.target.value, biLinkObject, false),
		];
		setBiLinkObject(newStateObj);
	};

	const onChangeEnableInput = () => {
		const newStateObj = [
			...modifyBiLinkState(keyProp, !enabled, biLinkObject, true),
		];
		setBiLinkObject(newStateObj);
	};
	const onChangeCheckBoxInput = () => {
		const newStateObj = [
			...modifyBiLinkState(keyProp, !value, biLinkObject, false),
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
					<Checkbox
						onCheckedChange={onChangeCheckBoxInput}
						id={`VALUE-${keyProp}`}
						size='small'
						variant='unstyled'
						hasCheckAnimation={false}
						defaultChecked={value ? 'yes' : 'no'}
						css={{
							'#checkbox-box': {
								height: '0.8125rem',
								width: '0.8125rem',
								color: colors.WHITE,
							},
						}}
					/>
				);
			case 'dropdown':
				return (
					<select
						name='dropDown'
						id={keyProp}
						onChange={onChangeInput}
					>
						{options.map((option: any) => (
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
							<Checkbox
								onCheckedChange={onChangeEnableInput}
								id={`ENABLE-${keyProp}`}
								size='small'
								variant='default'
								hasCheckAnimation={false}
								defaultChecked={enabled ? 'yes' : 'no'}
								css={{
									'#checkbox-box': {
										height: '0.8125rem',
										width: '0.8125rem',
										color: colors.WHITE,
									},
								}}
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

const DynamicObjectGenerator = ({ setBiLinkObject, biLinkObject }: any) => {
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
