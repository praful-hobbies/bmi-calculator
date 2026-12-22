# BMI Calculator

**Live site: https://praful-hobbies.github.io/bmi-calculator/**

[![BMI calculator showing 22.5 on a yellow measuring tape](docs/screenshot.png)](https://praful-hobbies.github.io/bmi-calculator/)

Shows your BMI on a measuring tape as you move the sliders, with the healthy weight range for your height.

- Metric (cm, kg) and imperial (ft, lb) units
- International (WHO) ranges, or the lower Asian Indian ranges from the [2009 Indian consensus statement](https://pubmed.ncbi.nlm.nih.gov/19582986/)
- A table of what each category means in weight at your height
- Works with a keyboard and on phones. Nothing you enter is sent anywhere.

For adults aged 20 and over. BMI is a screening number, not a diagnosis.

## Development

Built with React (Create React App).

```
npm install
npm start      # http://localhost:3000
npm test
npm run build
```

Every push to `master` is tested, built and published to GitHub Pages by `.github/workflows/deploy.yml`.
