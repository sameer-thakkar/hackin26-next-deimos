import React from 'react';
import styled from 'styled-components';
import { useAmp } from 'next/amp';
import sliceHandler from './sliceHandler';
import { RichText } from 'prismic-reactjs';
import RichContent, { H2, TitleTextCombo } from './richContent';
import PropTypes from 'prop-types';
import fonts from 'Static/typography/fonts';
import Conditional from '../conditional';

const StyledTabWrapper = styled.div`
	display: grid;
	grid-row-gap: 2.4em;
	line-height: 1.5;
	font-family: ${fonts.GRAPHIK};
	.tabs {
		display: grid;
		grid-auto-flow: column;
		grid-auto-columns: auto;
		margin-top: 0.444444444em;
		font-size: 1.8em;
		line-height: 1.5;
		grid-column-gap: 3em;
		border-bottom: 1px solid #ebebeb;
		justify-content: left;
	}
	h1,
	h2,
	h3,
	h4,
	h5,
	h6 {
		margin: 0;
		margin-bottom: 0.4em;
	}
	.tabs {
		h3 {
			margin-bottom: 0;
		}
	}
	${TitleTextCombo} {
		grid-row-gap: 2em;
		h2 {
			margin-bottom: 0;
		}
	}
	@media (max-width: 768px) {
		.tabs {
			overflow-x: scroll;
			grid-auto-columns: max-content;
		}
		h1,
		h2,
		h3,
		h4,
		h5,
		h6 {
			margin-bottom: 0.5em;
		}
		.tabs {
			font-size: 1.5em;
			grid-column-gap: 2em;
			h3 {
				margin-bottom: 0;
			}
		}
	}
`;

const StyledTab = styled.div`
	cursor: pointer;
	padding-bottom: 0.666666667em;
	display: block;
	width: 100%;
	${({ isActive }) => {
		return isActive
			? `
					color: #ec1943;
					border-bottom: 2px solid;
					font-weight: ${fonts.FONT_WEIGHT.MEDIUM};
				`
			: ``;
	}}
`;

const AmpSelectorContainer = styled.div`
	width: calc(100vw - 40px);
	amp-selector [role='tab'] {
		cursor: pointer;
		padding-bottom: 0.666666667em;
		display: block;
		width: 100%;
	}

	amp-selector [role='tab'][selected] {
		color: #ec1943;
		border-bottom: 2px solid;
		outline: none;
		font-weight: ${fonts.FONT_WEIGHT.MEDIUM};
	}

	amp-selector [role='tabpanel'] {
		display: none;
	}

	amp-selector [role='tabpanel'][selected] {
		outline: none;
		display: block;
		margin-top: 2.4em;
		.tab-item-amp {
			display: block;
		}
	}
`;

const TabWrapper = props => {
	const {
		heading,
		slices,
		sliceProps: parentSliceProps,
		description,
	} = props;
	const isAmp = useAmp();
	const defaultTab = slices.findIndex(
		slice => slice.primary.is_default == 'Yes',
	);
	let modifiedSlices = slices.map((slice, index) => {
		return { ...slice, index };
	});
	const [activeTabId, setActiveTab] = React.useState(
		defaultTab > -1 ? defaultTab : 0,
	);
	let sliceProps = {
		activeTabId,
		...parentSliceProps,
	};
	const hasDescription = RichText.asText(description).length > 1;

	return (
		<StyledTabWrapper>
			<Conditional if={heading || hasDescription}>
				<TitleTextCombo noMargin={true}>
					<H2 noMargin={true}>{heading}</H2>
					{hasDescription ? (
						<RichContent render={description} />
					) : null}
				</TitleTextCombo>
			</Conditional>
			{isAmp ? (
				<AmpSelectorContainer>
					<amp-selector
						className='tabs-with-selector tabs'
						role='tablist'
						on='select:tabWrapperPanel.toggle(index=event.targetOption, value=true)'
						keyboard-select-mode='focus'
					>
						{modifiedSlices.map((slice, index) => {
							return (
								<div
									key={index}
									role='tab'
									className='tab-heading'
									option={`${index}`}
									selected={index === 0}
								>
									{slice.primary.title}
								</div>
							);
						})}
					</amp-selector>
					<amp-selector id='tabWrapperPanel'>
						<div className='tab-content-wrap'>
							{modifiedSlices.map((slice, keyIndex) => {
								return (
									<div
										key={keyIndex}
										role='tabpanel'
										option={`${keyIndex}`}
										selected={keyIndex === 0}
									>
										{sliceHandler(slice, {
											...sliceProps,
											isActive: keyIndex === activeTabId,
										})}
									</div>
								);
							})}
						</div>
					</amp-selector>
				</AmpSelectorContainer>
			) : (
				<>
					<div className='tabs'>
						{slices.map((slice, index) => {
							return (
								<StyledTab
									as='h3'
									key={index}
									isActive={activeTabId === index}
									onClick={() => setActiveTab(index)}
								>
									{slice.primary.title}
								</StyledTab>
							);
						})}
					</div>
					<div className='tab-content-wrap'>
						{slices.map((slice, tabIndex) => {
							return sliceHandler(slice, {
								...sliceProps,
								isActive: tabIndex === activeTabId,
							});
						})}
					</div>
				</>
			)}
		</StyledTabWrapper>
	);
};

TabWrapper.propTypes = {
	heading: PropTypes.string,
	slices: PropTypes.array,
	sliceProps: PropTypes.any,
	description: PropTypes.any,
};

export default TabWrapper;
