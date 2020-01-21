import React from 'react';
import PropTypes from 'prop-types';
import ReadMoreBox from '../core/common/readMoreBox';
import HtmlSection from './htmlSection';
import PlatformUtils from 'Utils/platformUtils';

class Summary extends React.PureComponent {
	static propTypes = {
		sectionMaxHeights: PropTypes.number.isRequired, // height in px
		content: PropTypes.string,
		disableTranslate: PropTypes.bool,
	};

	constructor(props) {
		super(props);
		this.formattedData = this.formatData(this.props.content);
	}

	formatData = summary => {
		const match = summary.match(/<h2>(.*?)<\/h2>/g);
		if (!match) {
			return {
				preData: summary,
				data: [],
			};
		}
		const result = match.map(val => val);
		const data = [];
		let preData = '';
		for (let i = 0; i < result.length; i++) {
			const position = summary.indexOf(result[i]);
			if (i === 0) {
				if (position === 0) {
					preData = '';
				} else {
					preData = summary.substr(0, position);
				}
			}
			// Logic to find content and headers
			const obj = { content: '', title: '' };
			obj.title = result[i];
			if (i === result.length - 1) {
				obj.content = summary.substring(
					position + result[i].length,
					summary.length,
				);
			} else {
				obj.content = summary.substring(
					position + result[i].length,
					summary.indexOf(result[i + 1]),
				);
			}
			data.push(obj);
		}
		return { preData, data };
	};

	render() {
		const { preData, data } = this.formattedData;
		const { disableTranslate, sectionMaxHeights } = this.props;
		const isDesktop = PlatformUtils.isDesktop();
		return (
			<div className='summary-wrapper'>
				{preData ? (
					<HtmlSection
						id={isDesktop ? 'pre-data' : 'pre-data-mobile'}
						htmlContent={preData}
						disableTranslate={disableTranslate}
					/>
				) : null}
				{data.map(({ title, content }, index) => (
					<div className='summary-sub-section' key={index}>
						<HtmlSection
							htmlContent={title}
							disableTranslate={disableTranslate}
						/>
						<ReadMoreBox height={sectionMaxHeights}>
							<HtmlSection
								htmlContent={content}
								disableTranslate={disableTranslate}
							/>
						</ReadMoreBox>
					</div>
				))}
			</div>
		);
	}
}

export default Summary;
