# Natural Language PostgreSQL (Actualizado a Next.js 15/16 + React 19)

Este proyecto es una aplicación de **Next.js** que permite a los usuarios consultar una base de datos PostgreSQL utilizando lenguaje natural y visualizar los resultados instantáneamente. Utiliza el **AI SDK de Vercel** y modelos de **OpenAI** para traducir consultas en inglés/español a SQL puro.

## 🚀 Actualizaciones Recientes

Este proyecto ha sido actualizado para aprovechar las últimas tecnologías del ecosistema:
- **Next.js 16.2 (Turbopack)**: Mejor rendimiento de compilación y nuevas características de servidor.
- **React 19**: Soporte para las últimas APIs de React y mejoras en el renderizado.
- **TypeScript 6.0**: Tipado más estricto y seguro en todo el proyecto.
- **AI SDK v4**: Mejor integración con modelos de lenguaje y streaming de datos.

## ✨ Características

- **Lenguaje Natural a SQL**: Convierte preguntas simples como "¿Cuáles son las empresas con mayor valoración en USA?" en consultas SQL complejas.
- **Visualización Inteligente**: Genera automáticamente el tipo de gráfico (barras, líneas, áreas, pastel) que mejor represente los datos devueltos.
- **Explicación de Consultas**: Desglose paso a paso de la consulta SQL generada para que el usuario entienda qué está ocurriendo.
- **Interfaz Fluida**: Animaciones con Framer Motion y componentes optimizados con Tailwind CSS.

## 🛠️ Stack Tecnológico

- **Framework**: [Next.js](https://nextjs.org/) (App Router)
- **IA**: [Vercel AI SDK](https://sdk.vercel.ai/) & OpenAI GPT-4o
- **Base de Datos**: PostgreSQL (Vercel Postgres / Neon)
- **Gráficos**: [Recharts](https://recharts.org/)
- **Estilos**: Tailwind CSS & Lucide Icons
- **Validación**: Zod

## ⚙️ Configuración Local

1.  **Instalar dependencias**:
    ```bash
    pnpm install
    ```

2.  **Variables de Entorno**:
    Copia el archivo `.env.example` a `.env` y completa tus credenciales:
    ```bash
    OPENAI_API_KEY=tu_clave_aqui
    POSTGRES_URL="..."
    # ... otras variables de postgres
    ```

3.  **Datos (Seed)**:
    Descarga el dataset de unicornios de [CB Insights](https://www.cbinsights.com/research-unicorn-companies), guárdalo como `unicorns.csv` en la raíz y ejecuta:
    ```bash
    pnpm run seed
    ```

4.  **Desarrollo**:
    ```bash
    pnpm run dev
    ```

## 📊 Datos Disponibles
La base de datos contiene información sobre empresas "unicornio":
- Nombre de la empresa
- Valoración (en miles de millones)
- Fecha de ingreso al club unicornio
- País y Ciudad
- Industria
- Inversores principales

---
*Desarrollado con fines educativos y de demostración para el uso de IA en aplicaciones de datos.*
