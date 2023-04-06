import React from 'react';

import { getBaseUrl } from 'Utils/urlUtils';

import { Markdown } from '../elements';
import LinkCTA from '../linkCta';

import { Content, ContentHeading, SafetyMeasureTagWrapper } from './elements';
import SafetyMeasureTag from './safetyMeasureTag';

const AttractionContent = ({
	reopeningDate,
	safetyMeasures,
	newRules,
	whyVisit,
	tgid,
	ctaText,
}: any) => {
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
						{safetyMeasures.map((item: any, index: any) => (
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
