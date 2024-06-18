import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';

import Conditional from 'Components/common/conditional';
import { InclusionExclusionWrapper } from 'Components/common/hopOnHopOff/contentSections/inclusions/style';
import { HtmlContent } from 'Components/common/htmlContent';

import { Exclusion } from 'Assets/svg/exclusion';
import { Inclusion } from 'Assets/svg/inclusion';
import { ChevronDownSvg } from 'Assets/svg/product';

import { getProduct } from 'Utils/stateUtils';

import { strings } from 'Constants/strings';

const HopOnHopOffInclusionsSection = ({
	tgid,
	hideInclusions = false,
	numberOfInclusionsToShowUpfront = 5,
}: {
	tgid: number;
	hideInclusions?: boolean;
	numberOfInclusionsToShowUpfront?: number;
}) => {
	const [inclusionsExpanded, setInclusionsExpanded] = useState(false);

	const product = useSelector(state => getProduct(state, tgid));
	const { inclusions, exclusions } = product;

	const toggleInclusionsExpanded = () => {
		setInclusionsExpanded(!inclusionsExpanded);
	};

	const [inclusionList, exclusionList] = useMemo(() => {
		if (typeof window === 'undefined') return [];

		const parser = new DOMParser();

		const inclusionLiItems = parser
			.parseFromString(inclusions, 'text/html')
			.querySelectorAll('li');
		const exclusionLiItems = parser
			.parseFromString(exclusions, 'text/html')
			.querySelectorAll('li');

		return [
			Array.from(inclusionLiItems).map(item => item.innerHTML),
			Array.from(exclusionLiItems).map(item => item.innerHTML),
		];
	}, [inclusions, exclusions]);

	return (
		<InclusionExclusionWrapper
			$numberOfItemsToShow={
				hideInclusions && !inclusionsExpanded
					? numberOfInclusionsToShowUpfront
					: undefined
			}
			id='Inclusions'
		>
			<div className='title'>{strings.PP_HEADING_INCLUSIONS}</div>
			<ul>
				{inclusionList?.map(inclusion => (
					<li key={inclusion}>
						<Inclusion />
						<HtmlContent
							htmlContent={inclusion}
							disableTranslate={true}
						/>
					</li>
				))}
				{exclusionList?.map(exclusion => (
					<li key={exclusion}>
						<Exclusion />
						<HtmlContent
							htmlContent={exclusion}
							disableTranslate={true}
						/>
					</li>
				))}
			</ul>
			<Conditional
				if={
					hideInclusions &&
					(inclusionList?.length ?? 0) +
						(exclusionList?.length ?? 0) >
						6
				}
			>
				<div className='show-more' onClick={toggleInclusionsExpanded}>
					{inclusionsExpanded ? 'View less' : 'View more'}
					<ChevronDownSvg
						style={{
							transform: `rotate(${
								inclusionsExpanded ? '180deg' : '0'
							})`,
						}}
					/>
				</div>
			</Conditional>
		</InclusionExclusionWrapper>
	);
};

export default HopOnHopOffInclusionsSection;
