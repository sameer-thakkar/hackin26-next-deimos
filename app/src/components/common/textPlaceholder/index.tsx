import { placeholder } from './styles';

type TProps = {
	width: number;
	height: number;
};

export const TextPlaceholder = ({ width, height }: TProps) => {
	return <div className={placeholder} style={{ width, height }}></div>;
};
