import Link from 'next/link';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { ChevronLeftSvg } from 'Assets/svg/desktop/chevronLeft';
import { ChevronRightSvg } from 'Assets/svg/desktop/chevronRight';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const StyledPaginator = styled.ul`
	display: flex;
	flex-direction: row;
	gap: 8px;
	align-items: center;
	${getFontDetailsByLabel(TYPE_LABELS.TABLE_REGULAR)}
	color: ${colors.GREY_DS.G2};
	li {
		border-radius: 4px;
		display: flex;
		a,
		button {
			padding: 6px 10px;
		}
		&.active {
			background-color: ${colors.PURPS};
			color: ${colors.WHITE};
		}
		&.active:hover {
			background-color: ${colors.PURPS};
		}
		&.disable {
			opacity: 0.2;
		}
		&:hover {
			background-color: ${colors.PURPS_LEVEL[10]};
		}
	}
`;

const getPageSlug = (pageNumber: number) => {
	return `p-${pageNumber}`;
};
type TProps = {
	currentPage: number;
	totalPages: number;
	onClick?: (index: number) => void;
	basePath?: string;
	baseHref?: string;
};
function Paginator({
	currentPage,
	totalPages,
	onClick,
	basePath = '',
	baseHref = '',
}: TProps) {
	const disableNext = currentPage === totalPages;
	const disablePrev = currentPage === 1;
	return (
		<StyledPaginator className='pagination'>
			<li className={'back-arrow ' + (disablePrev ? 'disable' : '')}>
				{basePath && currentPage !== 1 ? (
					<Link
						prefetch={false}
						as={
							basePath +
							(currentPage - 1 !== 1
								? getPageSlug(currentPage - 1)
								: '')
						}
						href={
							baseHref + (currentPage - 1 !== 1 ? '[page]/' : '')
						}
					>
						<ChevronLeftSvg />
					</Link>
				) : (
					<button
						onClick={() =>
							currentPage > 1 && onClick?.(currentPage - 1)
						}
						aria-disabled={currentPage === 1}
					>
						<ChevronLeftSvg />
					</button>
				)}
			</li>
			{Array.from({ length: totalPages }).map((_, index) => (
				<li
					key={index}
					className={index + 1 === currentPage ? 'active' : ''}
				>
					{basePath ? (
						<Link
							prefetch={false}
							as={
								basePath +
								(index !== 0 ? getPageSlug(index + 1) : '')
							}
							href={baseHref + (index !== 0 ? '[page]/' : '')}
						>
							{index + 1}
						</Link>
					) : (
						<button onClick={() => onClick?.(index + 1)}>
							{index + 1}
						</button>
					)}
				</li>
			))}
			<li className={'next-arrow ' + (disableNext ? 'disable' : '')}>
				{basePath && currentPage !== totalPages ? (
					<Link
						prefetch={false}
						href={basePath + `p-${currentPage + 1}`}
					>
						<ChevronRightSvg />
					</Link>
				) : (
					<button
						onClick={() =>
							currentPage < totalPages &&
							onClick?.(currentPage + 1)
						}
						aria-disabled={currentPage === totalPages}
					>
						<ChevronRightSvg />
					</button>
				)}
			</li>
		</StyledPaginator>
	);
}

export default Paginator;
