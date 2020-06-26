import React from 'react';
import SafetyMeasureTag from './safetyMeasureTag';
import LinkCTA from '../linkCta';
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
						<p>{newRules}</p>
					</>
				)}
				{whyVisit && (
					<>
						<ContentHeading>Why Visit</ContentHeading>
						<p>{whyVisit}</p>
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
