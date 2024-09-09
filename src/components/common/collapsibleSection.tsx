import React from 'react';
import classNames from 'classnames';
import PropTypes from 'prop-types';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import LH3 from 'Components/common/localizedTags/localizedHeading3';

import { ChevronDownSvg } from 'Assets/svg/desktop/chevronDown';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

/* Styled Components */
const CollapsibleWrapper = styled.div`
	padding: 0;
	.collapsible-section-header {
		padding: 2rem 0 1.5rem 0;
		justify-content: space-between;
		h3.section-name {
			color: ${colors.GREY['44']};
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		}
		svg.arrow-icon {
			width: 1rem;
			height: 1rem;
			fill: none !important;
		}
	}
`;

interface Props {
	initiallyClosed: boolean;
	className: string;
	sectionName: string;
	children: any;
}

const CollapsibleSection = (props: Props) => {
	const { initiallyClosed, className, children, sectionName } = props;
	const [isCollapsed, setIsCollapsed] = React.useState(initiallyClosed);
	const onHeaderClick = () => {
		setIsCollapsed(isCollapsed => !isCollapsed);
	};
	const collapsibleSectionClass = classNames({
		'collapsible-section': true,
		[className]: !!className,
		collapsed: isCollapsed,
	});
	return (
		<CollapsibleWrapper className={collapsibleSectionClass}>
			<div className='collapsible-section-header' onClick={onHeaderClick}>
				<LH3 className='section-name'>{sectionName}</LH3>
				<ChevronDownSvg className={'arrow-icon'} />
			</div>
			<div className='collapsible-section-content'>{children}</div>
		</CollapsibleWrapper>
	);
};

CollapsibleSection.propTypes = {
	className: PropTypes.string,
	sectionName: PropTypes.string,
	children: PropTypes.node,
	initiallyClosed: PropTypes.bool,
};

CollapsibleSection.defaultProps = {
	initiallyClosed: false,
};

export default CollapsibleSection;
