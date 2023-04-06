import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import GenericDrawer from 'Containers/mobile/genericDrawer';

import Conditional from 'Components/common/conditional';

import { Chevron } from 'Assets/commonSvgs';
import { CloseSvg } from 'Assets/svg/alert/CloseSvg';

import { trackEvent } from 'Utils/analytics';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const SortContainer = styled.div`
	margin-top: 3.2rem;
	cursor: pointer;
	position: relative;
`;

const SortTitleContainer = styled.div`
	display: flex;
	align-items: center;
	justify-content: space-between;

	.sort-option-btn {
		display: flex;
		align-items: center;
	}

	svg {
		width: 1.2rem;
		margin-left: 0.9rem;
	}
`;

const SortOptionsDrawer = styled.div`
	padding: 2.4rem;
`;

const SortOptionTitleContainer = styled.div`
	display: flex;
	align-items: center;
	padding-bottom: 2.4rem;
`;

const CloseButton = styled.button`
	margin-left: auto;
`;

const SortOptionTitle = styled.h1`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
	margin-left: auto;
`;

const SortOptionInputContainer = styled.div`
	.sortInputField {
		width: 100%;
		margin-bottom: 1.6rem;
		display: flex;

		:last-child {
			margin-bottom: 0;
		}
	}

	.sortInputField > label {
		width: 100%;
		cursor: pointer;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)}
	}

	.radioContainer {
		position: relative;
	}

	.radioContainer input {
		cursor: pointer;
		display: none;
	}

	.radioContainer .circle {
		display: inline-block;
		width: 2rem;
		height: 2rem;
		border-radius: 50%;
		border: 1px solid ${colors.GREY.C4};
		position: absolute;
		right: 0;
	}

	.radioContainer:hover .circle {
		border-color: ${colors.PURPS};
	}

	.radioContainer input:checked + .circle {
		background: ${colors.PURPS};
		border: none;
	}

	.radioContainer input:checked + .circle:before {
		content: '';
		width: 0.8rem;
		height: 0.8rem;
		background: ${colors.WHITE};
		border-radius: 50%;
		position: absolute;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
	}
`;

const ApplyButton = styled.button`
	background: ${colors.PURPS};
	${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)};
	color: ${colors.WHITE};
	width: 100%;
	padding: 1.1rem 0 1.3rem;
	border-radius: 0.8rem;
`;

const SortOptions = ({
	displaySortDrawer,
	sortOptionSelected,
	displaySortOptionsDrawer,
	handleSortOptions,
	applySort,
	closeDrawerHandler,
}: any) => {
	return (
		<SortContainer className='sort-container'>
			<SortTitleContainer
				onClick={() => {
					displaySortDrawer();

					trackEvent({
						eventName: 'Sort By Clicked',
					});
				}}
			>
				<span>{strings.SORT_BY}:</span>
				<span className='sort-option-btn'>
					{sortOptionSelected}
					<Chevron orientation='down' />
				</span>
			</SortTitleContainer>

			<Conditional if={displaySortOptionsDrawer}>
				<GenericDrawer
					// @ts-expect-error TS(2322): Type '{ className: string; content: Element; cta: ... Remove this comment to see the full error message
					className='drawer'
					content={
						<SortOptionsDrawer>
							<SortOptionTitleContainer>
								<SortOptionTitle>
									{strings.SORT_BY}
								</SortOptionTitle>
								<CloseButton onClick={closeDrawerHandler}>
									<CloseSvg
										width={20}
										height={20}
										fill='#fff'
									/>
								</CloseButton>
							</SortOptionTitleContainer>

							<SortOptionInputContainer>
								<div className='sortInputField'>
									<label
										className='radioContainer'
										htmlFor={strings.RECENT}
									>
										{strings.RECENT}
										<input
											type='radio'
											id={strings.RECENT}
											value={strings.RECENT}
											checked={
												sortOptionSelected ===
												`${strings.RECENT}`
											}
											data-sort='RECENT'
											onChange={handleSortOptions}
										/>
										<span className='circle'></span>
									</label>
								</div>

								<div className='sortInputField'>
									<label
										className='radioContainer'
										htmlFor={strings.RATING_HIGH_TO_LOW}
									>
										{strings.RATING_HIGH_TO_LOW}
										<input
											type='radio'
											id={strings.RATING_HIGH_TO_LOW}
											value={strings.RATING_HIGH_TO_LOW}
											checked={
												sortOptionSelected ===
												`${strings.RATING_HIGH_TO_LOW}`
											}
											data-sort='HIGH_TO_LOW'
											onChange={handleSortOptions}
										/>
										<span className='circle'></span>
									</label>
								</div>

								<div className='sortInputField'>
									<label
										className='radioContainer'
										htmlFor={strings.RATING_LOW_TO_HIGH}
									>
										{strings.RATING_LOW_TO_HIGH}
										<input
											type='radio'
											id={strings.RATING_LOW_TO_HIGH}
											value={strings.RATING_LOW_TO_HIGH}
											checked={
												sortOptionSelected ===
												`${strings.RATING_LOW_TO_HIGH}`
											}
											data-sort='LOW_TO_HIGH'
											onChange={handleSortOptions}
										/>
										<span className='circle'></span>
									</label>
								</div>
							</SortOptionInputContainer>
						</SortOptionsDrawer>
					}
					cta={
						<ApplyButton onClick={applySort}>
							{strings.APPLY}
						</ApplyButton>
					}
					analytics={{}}
					trackEvents={false}
				/>
			</Conditional>
		</SortContainer>
	);
};

export default SortOptions;
