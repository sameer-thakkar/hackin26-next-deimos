import Slider from 'react-slick';

type SlickSliderTypes = {
	sliderRef: React.RefObject<HTMLInputElement>;
	props: Object;
};

// Workaround to Fix: https://github.com/vercel/next.js/issues/4957
const SlickSlider = ({ sliderRef, ...props }: SlickSliderTypes) => {
	return <Slider {...props} ref={sliderRef} />;
};

export default SlickSlider;
