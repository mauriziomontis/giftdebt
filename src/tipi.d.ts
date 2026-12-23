declare module 'pdfmake/build/pdfmake.min.js' {
  const pdfMake: {
    addFonts(f: object): void;
    createPdf(doc: object): { getBlob(): Promise<Blob> };
  };
  export default pdfMake;
}
