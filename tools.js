/* YOUR TOOL LIST. This is the only file to edit when your tools change.

   name   what people see
   logo   a key from logos.js (python, databricks, langchain, kubernetes ...).
          Leave it out if there isn't one, and use mark.
   mark   two or three letters to show when there is no logo
   note   one short line on what you use it for */
const TOOLS = [
  { group: 'Agents and LLMs', tools: [
    { name: 'LangChain', logo: 'langchain', note: 'Building AI agents and the steps they follow.' },
    { name: 'LangSmith', mark: 'LS', note: 'Tracing and testing what an agent does.' },
    { name: 'Claude', logo: 'claude', note: 'One of the models I build with through the API.' },
    { name: 'OpenAI', mark: 'GPT', note: 'One of the models I build with through the API.' },
    { name: 'Gemini', logo: 'googlegemini', note: 'One of the models I build with through the API.' },
    { name: 'Copilot', logo: 'githubcopilot', note: 'AI help while writing code.' },
    { name: 'LLaMA', logo: 'meta', note: 'Self-hosted, for labeling articles.' },
    { name: 'Milvus', logo: 'milvus', note: 'Vector search behind a RAG agent.' },
  ]},
  { group: 'Languages', tools: [
    { name: 'Python', logo: 'python', note: 'My main language, for pipelines, models and automation.' },
    { name: 'SQL', mark: 'SQL', note: 'Daily work in Snowflake, BigQuery and MySQL.' },
    { name: 'R', logo: 'r', note: 'Statistical analysis.' },
    { name: 'JavaScript', logo: 'javascript', note: 'Dashboard front ends and custom charts.' },
    { name: 'HTML', logo: 'html5', note: 'Internal web tools, and this site.' },
    { name: 'CSS', logo: 'css', note: 'Internal web tools, and this site.' },
  ]},
  { group: 'Machine learning', tools: [
    { name: 'XGBoost', mark: 'XGB', note: 'The subscription propensity model behind the paywall.' },
    { name: 'scikit-learn', logo: 'scikitlearn', note: 'Classification, clustering and evaluation.' },
    { name: 'PyTorch', logo: 'pytorch', note: 'Deep learning.' },
    { name: 'TensorFlow', logo: 'tensorflow', note: 'Deep learning.' },
    { name: 'Hugging Face', logo: 'huggingface', note: 'BERT embeddings and BERTopic.' },
    { name: 'spaCy', logo: 'spacy', note: 'Text processing.' },
    { name: 'pandas', logo: 'pandas', note: 'Analysis, feature work and backtesting.' },
    { name: 'Polars', logo: 'polars', note: 'Fast dataframes.' },
    { name: 'NumPy', logo: 'numpy', note: 'Numerical work.' },
    { name: 'PySpark', logo: 'apachespark', note: 'Large-scale data processing.' },
  ]},
  { group: 'Data platforms', tools: [
    { name: 'Snowflake', logo: 'snowflake', note: 'The warehouse behind Customer 360.' },
    { name: 'BigQuery', logo: 'googlebigquery', note: 'Engagement data and hourly syncs.' },
    { name: 'Kafka', logo: 'apachekafka', note: 'Streaming events.' },
    { name: 'MySQL', logo: 'mysql', note: 'Production databases.' },
    { name: 'MongoDB', logo: 'mongodb', note: 'Production databases.' },
    { name: 'Redis', logo: 'redis', note: 'Caching.' },
    { name: 'Hive', logo: 'apachehive', note: 'Large-scale tables.' },
  ]},
  { group: 'Customer and marketing data', tools: [
    { name: 'RudderStack', mark: 'RS', note: 'I led the migration to it, at a 4x lower cost.' },
    { name: 'mParticle', mark: 'mP', note: 'Identity across web, app and email.' },
    { name: 'Braze', mark: 'Bz', note: 'Onboarding, win-back and retention campaigns.' },
    { name: 'Mixpanel', logo: 'mixpanel', note: 'Hundreds of dashboards and more than 1,000 reports.' },
    { name: 'LiveRamp', mark: 'LR', note: 'Clean room matching across advertising platforms.' },
    { name: 'OneTrust', mark: 'OT', note: 'Consent and privacy.' },
  ]},
  { group: 'Charts and dashboards', tools: [
    { name: 'Superset', logo: 'apachesuperset', note: 'Engagement and subscription dashboards.' },
    { name: 'Tableau', mark: 'Tb', note: 'Interactive dashboards.' },
    { name: 'Plotly', logo: 'plotly', note: 'Interactive charts.' },
    { name: 'Matplotlib', logo: 'matplotlib', note: 'Charts for analysis.' },
  ]},
  { group: 'Cloud and infrastructure', tools: [
    { name: 'AWS', logo: 'aws', note: 'EC2 and RDS.' },
    { name: 'Google Cloud', logo: 'googlecloud', note: 'Cloud Storage and BigQuery.' },
    { name: 'Azure', logo: 'azure', note: 'Static hosting.' },
    { name: 'Docker', logo: 'docker', note: 'Packaging services.' },
    { name: 'Linux', logo: 'linux', note: 'Running and migrating production servers.' },
    { name: 'GitLab', logo: 'gitlab', note: 'Version control and CI/CD.' },
    { name: 'GitHub', logo: 'github', note: 'Version control.' },
  ]},
];
