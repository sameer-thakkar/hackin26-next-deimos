import Image from 'Components/common/image';

import PersonaPaperOverlay from 'Assets/svg/personaPaperOverlay';

import { PersonaImageContainer, PersonaTitle } from './styles';

type Props = {
	imageUrl?: string;
	height?: number;
	width?: number;
	displayName?: string;
	alt: string;
	isHeader?: boolean;
	as?: any;
	onClick?: () => void;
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
					/>
					<PersonaPaperOverlay />
				</>
			)}
			{displayName && <PersonaTitle>{displayName}</PersonaTitle>}
		</PersonaImageContainer>
	);
};

export default PersonaImage;
