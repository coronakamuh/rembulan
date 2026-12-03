// Supaya impor gambar PNG (misalnya `logo.png`) dikenali TypeScript.
declare module "*.png" {
  const src: string;
  export default src;
}
