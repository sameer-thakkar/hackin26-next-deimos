/* Node Dependencies */
import React from 'react';
import PropTypes from 'prop-types';
import InputRange from 'react-input-range';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';

/* Constants */
import { strings } from 'Constants/strings';

/* Components */
import LSpan from 'Components/common/localizedTags/localizedSpan';

/* Typography */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';
import { formatPrice } from 'Utils/gen';

/* Styled Components */
const InputPriceSection = styled.div`
	border: 1px solid ${colors.GREY['E2']};
	width: 13.3em;
	display: flex;
	flex-direction: column;
	padding: 1.2em 0.8em;
	height: 6.2em;
	border-radius: 0.4em;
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
		width: calc(50vw - 3.2rem);
	}
`;

const PriceDisplaySection = styled.div`
	display: flex;
	justify-content: space-between;
	margin-top: 3em;
	margin-bottom: 1.2em;

	@media (max-width: 768px) {
		margin-top: 0;
	}
`;

class PriceFilter extends React.Component {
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

	UNSAFE_componentWillReceiveProps(nextProps) {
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

	onSliderChange = value => {
		if (value.max <= this.props.max) {
			this.setState({
				start: value.min,
				end: value.max,
			});
		}
	};

	onSliderChangeComplete = range => {
		this.props.onChange(range);
	};

	getStartFromProps = (props = this.props) => {
		const { min, max, start } = props;
		if (!start) return min;
		if (start >= min && start <= max) return start;
		return min;
	};

	getEndFromProps = (props = this.props) => {
		const { min, max, end } = props;
		if (!end) return max;
		if (end >= min && end <= max) return end;
		return max;
	};

	render() {
		const { start, end } = this.state;
		const value = { min: start, max: end };
		const { currency, min, max } = this.props;
		const currencySymbol = currency?.localSymbol;
		return (
			<div className='price-filter'>
				<InputRange
					minValue={min}
					maxValue={max}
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
								{formatPrice(value.min, {
									localSymbol: currencySymbol,
								})}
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
								{formatPrice(value.max, {
									localSymbol: currencySymbol,
								})}
							</LSpan>
						</div>
					</InputPriceSection>
				</PriceDisplaySection>
			</div>
		);
	}
}

PriceFilter.propTypes = {
	min: PropTypes.number,
	max: PropTypes.number,
	currency: PropTypes.object,
	start: PropTypes.number,
	end: PropTypes.number,
	onChange: PropTypes.func,
};

export default PriceFilter;
