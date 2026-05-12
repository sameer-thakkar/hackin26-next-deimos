import Link from 'next/link';

import {
	PersonaImageContainer,
	PersonaTitle,
} from 'Containers/common/personaAffinity/image/styles';

import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';
import RenderOneOf from 'Components/common/renderOneOf';

type Props = {
	imageUrl?: string;
	height?: number;
	width?: number;
	displayName?: string;
	alt: string;
	isHeader?: boolean;
	as?: any;
	onClick?: () => void;
	useAsLink?: boolean;
	url?: string;
};

const PersonaImage = ({
	imageUrl,
	height,
	width,
	alt,
	displayName,
	isHeader = false,
	as,
	onClick,
	useAsLink = false,
	url,
}: Props) => {
	return (
		<PersonaImageContainer $isHeader={isHeader} as={as} onClick={onClick}>
			{imageUrl && (
				<>
					<Image
						src={imageUrl}
						height={height}
						width={width}
						alt={alt}
						density={2.1}
					/>
				</>
			)}
			<Conditional if={displayName}>
				<RenderOneOf positionalConditions={[useAsLink, !useAsLink]}>
					<Link
						href={url!}
						aria-label={displayName}
						prefetch={false}
						target='_blank'
					>
						<PersonaTitle onClick={e => e.stopPropagation()}>
							{displayName}
						</PersonaTitle>
					</Link>
					<PersonaTitle>{displayName}</PersonaTitle>
				</RenderOneOf>
			</Conditional>
		</PersonaImageContainer>
	);
};

export default PersonaImage;
