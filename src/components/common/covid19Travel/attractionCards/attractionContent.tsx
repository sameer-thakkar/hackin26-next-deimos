import React from 'react';
import SafetyMeasureTag from './safetyMeasureTag';
import LinkCTA from '../linkCta';
import { Markdown } from '../elements';
import { getBaseUrl } from 'Utils/urlUtils';
import { Content, ContentHeading, SafetyMeasureTagWrapper } from './elements';

const AttractionContent = ({
	reopeningDate,
	safetyMeasures,
	newRules,
	whyVisit,
	tgid,
	ctaText,
}) => {
	return (
		<>
			<Content>
				{reopeningDate && (
					<ContentHeading>
						Reopening Date: {reopeningDate}
					</ContentHeading>
				)}
				{safetyMeasures && (
					<SafetyMeasureTagWrapper>
						{safetyMeasures.map((item, index) => (
							<SafetyMeasureTag text={item} key={index} />
						))}
					</SafetyMeasureTagWrapper>
				)}
				{newRules && (
					<>
						<ContentHeading>New Rules for Tourists</ContentHeading>
						<Markdown source={newRules} />
					</>
				)}
				{whyVisit && (
					<>
						<ContentHeading>Why Visit</ContentHeading>
						<Markdown source={whyVisit} />
					</>
				)}
			</Content>
			{tgid && (
				<LinkCTA href={`${getBaseUrl()}/tour/${tgid}`} text={ctaText} />
			)}
		</>
	);
};

export default AttractionContent;
