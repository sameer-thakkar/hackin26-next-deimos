import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';

import PlatformUtils from 'Utils/platformUtils';

import AccordionContentSection from './accordionContentSection';
import Conditional from './conditional';
import HtmlSection from './htmlSection';

const SummaryWrapper = styled.div`
	#pre-data {
		margin-bottom: 4em;
	}
	#pre-data-mobile {
		margin-bottom: 3em;
	}
`;

class Summary extends React.PureComponent {
	static propTypes = {
		sectionMaxHeights: PropTypes.number, // height in px
		content: PropTypes.string,
		disableTranslate: PropTypes.bool,
		trackSectionViews: PropTypes.func,
		isAccordionPanelOpen: PropTypes.bool,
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
		const { disableTranslate, trackSectionViews, isAccordionPanelOpen } =
			this.props;
		const isDesktop = PlatformUtils.isDesktop();
		const headings = data?.map(d => d.title?.match(/<h2>(.*?)<\/h2>/)[1]);
		return (
			<SummaryWrapper>
				{preData ? (
					<HtmlSection
						id={isDesktop ? 'pre-data' : 'pre-data-mobile'}
						htmlContent={preData}
						disableTranslate={disableTranslate}
					/>
				) : null}
				<Conditional if={headings}>
					{data.map(({ content }, index) => (
						<AccordionContentSection
							key={index}
							heading={headings[index]}
							htmlContent={content}
							disableTranslate={disableTranslate}
							trackSectionViews={trackSectionViews}
							isAccordionPanelOpen={isAccordionPanelOpen}
						/>
					))}
				</Conditional>
			</SummaryWrapper>
		);
	}
}

export default Summary;
