/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import Image from '@headout/aer/src/atoms/Image';

import { getImgixUrl } from 'Utils/imageUtils';

import { Heading, RowLayout } from '../../style';

export const ImageRowLayout = styled(RowLayout)`
	column-gap: 8px;
`;

const ImageContainer = styled.div`
	width: 64px;
`;

const TourHeading = styled(Heading)<{ $allowOverflowTillLine?: number }>`
	margin-top: -4px;
	${({ $allowOverflowTillLine }) =>
		$allowOverflowTillLine &&
		`
			white-space: nowrap;
			text-overflow: ellipsis;
			overflow: hidden;
			@supports (-webkit-line-clamp: ${$allowOverflowTillLine}) {
				overflow: hidden;
				text-overflow: ellipsis;
				white-space: initial;
				display: -webkit-box;
				-webkit-line-clamp: ${$allowOverflowTillLine};
				-webkit-box-orient: vertical;
			}
		`}
`;

export const TourNameWithCover = ({
	imageUrl,
	tourName,
	allowTitleOverflowTillLine,
}: {
	imageUrl: string;
	tourName: string;
	allowTitleOverflowTillLine?: number;
}) => {
	return (
		<ImageRowLayout>
			<ImageContainer>
				<Image
					src={getImgixUrl({
						url: imageUrl,
						height: 120,
						quality: 25,
					})}
					style={{
						maxHeight: 40,
						aspectRatio: '16 / 10',
						borderRadius: '4px',
					}}
					fit='cover'
					alt='Tour cover Image'
				/>
			</ImageContainer>
			<TourHeading
				$allowOverflow
				$allowOverflowTillLine={allowTitleOverflowTillLine}
				data-qa-marker='od-product-name'
			>
				{tourName}
			</TourHeading>
		</ImageRowLayout>
	);
};
