import React from 'react';
import InputRange from 'react-input-range';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import LSpan from 'Components/common/localizedTags/localizedSpan';

import { formatPrice } from 'Utils/gen';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

/* Styled Components */
const InputPriceSection = styled.div`
	border: 1px solid ${colors.GREY['E2']};
	width: 8.3125rem;
	display: flex;
	flex-direction: column;
	padding: 0.75rem 0.5rem;
	height: 3.875rem;
	border-radius: 0.25rem;
	cursor: default;
	.heading {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
		color: ${colors.GREY['88']};
	}
	.value {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		color: ${colors.GREY['66']};
	}

	@media (max-width: 768px) {
		width: calc(50vw - 2rem);
	}
`;

const PriceDisplaySection = styled.div`
	display: flex;
	justify-content: space-between;
	margin-top: 1.875rem;
	margin-bottom: 0.75rem;

	@media (max-width: 768px) {
		margin-top: 0;
	}
`;

type Props = {
	min?: number;
	max?: number;
	currency?: any;
	start?: number;
	end?: number;
	onChange?: (...args: any[]) => any;
};

type State = any;

class PriceFilter extends React.Component<Props, State> {
	state = {
		start: this.props.start || this.props.min,
		end: this.props.end || this.props.max,
	};

	componentDidMount() {
		const sliderDivList = document.querySelectorAll('.input-range__slider');
		sliderDivList &&
			sliderDivList.forEach(node => {
				const lineText = document.createElement('span');
				lineText.style.fontSize = '10px';
				lineText.style.color = '#9f9f9f';
				lineText.style.letterSpacing = '2px';
				lineText.style.marginLeft = '2px';
				lineText.style.marginBottom = '1px';
				lineText.innerText = '||';
				node.appendChild(lineText);
			});
	}

	UNSAFE_componentWillReceiveProps(nextProps: any) {
		const minChanged = nextProps.min !== this.props.min;
		const maxChanged = nextProps.max !== this.props.max;
		const startChanged = nextProps.start !== this.props.start;
		const endChanged = nextProps.end !== this.props.end;
		if (minChanged || maxChanged || startChanged || endChanged) {
			this.setState({
				start: this.getStartFromProps(nextProps),
				end: this.getEndFromProps(nextProps),
			});
		}
	}

	onSliderChange = (value: any) => {
		// @ts-expect-error TS(2532): Object is possibly 'undefined'.
		if (value.max <= this.props.max) {
			this.setState({
				start: value.min,
				end: value.max,
			});
		}
	};

	onSliderChangeComplete = (range: any) => {
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		this.props.onChange(range);
	};

	getStartFromProps = (props = this.props) => {
		const { min, max, start } = props;
		if (!start) return min;
		// @ts-expect-error TS(2532): Object is possibly 'undefined'.
		if (start >= min && start <= max) return start;
		return min;
	};

	getEndFromProps = (props = this.props) => {
		const { min, max, end } = props;
		if (!end) return max;
		// @ts-expect-error TS(2532): Object is possibly 'undefined'.
		if (end >= min && end <= max) return end;
		return max;
	};

	render() {
		const { start, end } = this.state;
		const value = { min: start, max: end };
		const { currency, min, max } = this.props;
		return (
			<div className='price-filter'>
				<InputRange
					minValue={min}
					maxValue={max}
					// @ts-expect-error TS(2769): No overload matches this call.
					value={value}
					onChange={this.onSliderChange}
					onChangeComplete={this.onSliderChangeComplete}
				/>
				<PriceDisplaySection>
					<InputPriceSection>
						<div>
							<LSpan className={'heading'}>
								{strings.CATEGORY_PAGE.MIN_PRICE}
							</LSpan>
						</div>
						<div>
							<LSpan className={'value'}>
								{formatPrice(value.min, currency)}
							</LSpan>
						</div>
					</InputPriceSection>
					<InputPriceSection>
						<div>
							<LSpan className={'heading'}>
								{strings.CATEGORY_PAGE.MAX_PRICE}
							</LSpan>
						</div>
						<div>
							<LSpan className={'value'}>
								{formatPrice(value.max, currency)}
							</LSpan>
						</div>
					</InputPriceSection>
				</PriceDisplaySection>
			</div>
		);
	}
}

export default PriceFilter;
