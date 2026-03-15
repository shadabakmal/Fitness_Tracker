import { factories } from '@strapi/strapi';
import { analyzeImage } from '../services/gemini';

export default factories.createCoreController('api::food-log.food-log', ({ strapi }) => ({
  async analyze(ctx) {
    try {
      // Log 1: Check if request reached here
      console.log("Endpoint hit!");

      const file = ctx.request.files?.image as any;
      if (!file) return ctx.badRequest('No image found in request');

      const filePath = file.filepath || file.path;

      // Log 2: Call the service and catch its specific error
      const result = await analyzeImage(filePath);
      
      return ctx.send({ success: true, result });
    } catch (error: any) {
      // This sends the actual error message (e.g., "API Key Invalid") 
      // back to your React app so you can see it in the Network tab
      console.error("BACKEND CRASH:", error.message);
      return ctx.internalServerError(`Backend Error: ${error.message}`);
    }
  }
}));