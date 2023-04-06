import React from 'react';
import Link from 'next/link';
import styled from 'styled-components';

import { strings } from 'Constants/strings';

const ViewMore = styled.div`
	border: 0.2em solid #da394b;
	border-radius: 0.4em;
	width: 100%;
	height: 100%;
	display: grid;
	align-items: center;
	justify-content: center;
	text-decoration: none;
	text-align: center;
	color: #da394b;
	font-family: Graphik;
	font-style: normal;
	font-weight: 500;
	line-height: 2.8em;
	letter-spacing: 0.006em;
	cursor: pointer;
	.view-all-button {
		font-size: 2em;
	}
`;

type Props = {
    buttonText?: string;
    viewAllLink?: string;
    href?: string;
    filterQuery?: boolean;
    remainingCardCount?: number;
};

class ViewAllProducts extends React.Component<Props> {

	render() {
		const {
			viewAllLink,
			buttonText,
			href,
			remainingCardCount,
		} = this.props;
// @ts-expect-error TS(2532): Object is possibly 'undefined'.
		if (remainingCardCount <= 0) return null;
		return (
// @ts-expect-error TS(2322): Type 'string | undefined' is not assignable to typ... Remove this comment to see the full error message
			<Link passHref={true} prefetch={false} href={href} as={viewAllLink}>
				<a className='block'>
					<ViewMore>
						<div className='view-all-button'>
							{buttonText ||
								strings.formatString(
									strings.PLUS_MORE,
									remainingCardCount,
								)}
						</div>
					</ViewMore>
				</a>
			</Link>
		);
	}
}

export default ViewAllProducts;
