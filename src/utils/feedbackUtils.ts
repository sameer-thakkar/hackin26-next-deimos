export const removeImage = (
	imageIndex: number,
	files: File[],
	setFiles: React.Dispatch<React.SetStateAction<File[]>>,
) => {
	const filteredImages = files.filter((_, index) => index !== imageIndex);
	setFiles(filteredImages);
};
