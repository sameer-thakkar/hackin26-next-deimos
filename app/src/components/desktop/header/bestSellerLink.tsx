'use client';

import { Link } from '@headout/eevee';

type Props = {
	text: string;
	url: string;
};

const BestSellerLink = ({ text, url }: Props) => {
	const handleClick = () => {
		window.location.href = url;
	};

	return (
		<Link as='button' underline={false} onClick={handleClick} text={text} />
	);
};

export default BestSellerLink;
