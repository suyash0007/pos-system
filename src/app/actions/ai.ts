'use server'

import { GoogleGenerativeAI } from '@google/generative-ai'

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY || '')

export async function suggestRecipe(menuItemName: string) {
    if (!process.env.GOOGLE_AI_API_KEY) {
        return { error: 'Google AI API Key not configured. Please add GOOGLE_AI_API_KEY to your environment variables.' }
    }

    try {
        // Use the most current stable model name
        const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' })

        const prompt = `You are a world-class executive chef and inventory specialist. 
        I need a realistic recipe breakdown for a menu item called "${menuItemName}".
        
        Return the result ONLY as a JSON array of objects with the following keys:
        - "name": (string) name of the ingredient
        - "quantity": (number) the precise amount used for ONE serving
        - "unit": (string) the metric unit (e.g., "g", "ml", "pcs", "kg", "L")
        
        Make sure the quantities reflect one single standard serving in a high-end restaurant.
        Example: [{"name": "Beef Patty", "quantity": 200, "unit": "g"}, {"name": "Burger Bun", "quantity": 1, "unit": "pcs"}]`

        const result = await model.generateContent(prompt)
        const response = await result.response
        const text = response.text()

        // Clean the response in case Gemini wraps it in markdown code blocks
        const jsonMatch = text.match(/\[[\s\S]*\]/)
        if (!jsonMatch) {
            throw new Error('Failed to parse AI response into JSON.')
        }

        const ingredients = JSON.parse(jsonMatch[0])
        return { data: ingredients }
    } catch (error: any) {
        console.error('Gemini API Error:', error)
        return { error: error.message || 'Failed to generate recipe suggestion.' }
    }
}
