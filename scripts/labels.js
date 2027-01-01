// Turns the slugs AWS puts in <category> tags into readable names.
//   marketing:marchitecture/<topic>   → a topic, folded into a short canonical list
//   general:products/<service>        → a service, e.g. "amazon-ec2" → "Amazon EC2"

const TOPICS = {
  'AI & ML': ['artificial-intelligence', 'aiml'],
  'Analytics': ['analytics'],
  'Application integration': ['application-services', 'messaging'],
  'Business applications': ['business-productivity', 'applications'],
  'Compute': ['compute', 'high-performance-computing'],
  'Contact center': ['contact-center'],
  'Containers': ['containers', 'containers-and-deployment'],
  'Cost management': ['cloud-financial-management', 'cost-management', 'pricing', 'lower-cost'],
  'Databases': ['databases', 'database-and-data-warehouse'],
  'Developer tools': ['developer-tools', 'developer', 'developers'],
  'End-user computing': ['desktop-and-app-streaming'],
  'Games': ['gaming', 'game-development'],
  'Global infrastructure': ['global-infrastructure'],
  'IoT': ['internet-of-things'],
  'Management & governance': ['management-and-administration', 'management-and-governance', 'management-tools'],
  'Media': ['media-services'],
  'Migration': ['migration', 'disaster-recovery'],
  'Mobile': ['mobile-services'],
  'Networking': ['networking', 'networking-and-content-delivery', 'content-delivery'],
  'Security & identity': ['security', 'security-and-compliance', 'security-compliance', 'security-identity-and-compliance'],
  'Serverless': ['serverless'],
  'Storage': ['storage', 'backup-and-storage'],
}

const TOPIC_BY_SLUG = new Map(
  Object.entries(TOPICS).flatMap(([label, slugs]) => slugs.map((s) => [s, label]))
)

// Different slugs AWS uses for the same service
const SERVICE_ALIASES = {
  'amazon-simple-storage-service': 'amazon-s3',
  'amazon-virtual-private-cloud': 'amazon-vpc',
  'aws-identity-and-access-management': 'aws-iam',
  'amazon-appstream-2-0': 'amazon-appstream',
  'amazon-elastic-load-balancing': 'elastic-load-balancing',
}

const SERVICE_NAMES = {
  'aws-govcloud-us': 'AWS GovCloud (US)',
  'amazon-appstream': 'Amazon AppStream 2.0',
  'elastic-load-balancing': 'Elastic Load Balancing',
  'amazon-fsx-netapp-ontap': 'Amazon FSx for NetApp ONTAP',
}

// Words that AWS writes in a fixed case
const WORDS = Object.fromEntries(
  [
    'API', 'AI', 'ML', 'EC2', 'RDS', 'S3', 'IAM', 'EKS', 'ECS', 'ECR', 'EMR', 'MSK', 'MQ', 'SNS', 'SQS', 'SES',
    'VPC', 'VPN', 'WAF', 'SQL', 'MWAA', 'IoT', 'FSx', 'EBS', 'EFS', 'KMS', 'HSM', 'SDK', 'CDK', 'CLI', 'DMS',
    'DynamoDB', 'CloudFront', 'CloudWatch', 'CloudTrail', 'CloudFormation', 'CloudShell', 'CloudHSM',
    'ElastiCache', 'OpenSearch', 'SageMaker', 'GuardDuty', 'HealthLake', 'DocumentDB', 'MemoryDB',
    'QuickSight', 'WorkSpaces', 'AppStream', 'GameLift', 'DataSync', 'DataZone', 'CodeDeploy', 'CodeBuild',
    'CodePipeline', 'CodeCommit', 'CodeArtifact', 'CodeCatalyst', 'MediaLive', 'MediaTailor', 'MediaConvert',
    'MediaPackage', 'MediaConnect', 'PrivateLink', 'NetApp', 'ONTAP', 'EventBridge', 'AppSync', 'AppConfig',
    'AppFlow', 'DevOps', 'OpsWorks', 'SiteWise', 'RoboMaker', 'WorkMail', 'DeepRacer', 'HealthOmics',
    'IQ', 'ID', 'DNS', 'HPC', 'GPU', 'SaaS', 'AMI', 'VMware', 'for', 'and', 'on',
  ].map((w) => [w.toLowerCase(), w])
)

export function topicLabel(slug) {
  return TOPIC_BY_SLUG.get(slug) ?? null
}

export function serviceSlug(slug) {
  return SERVICE_ALIASES[slug] ?? slug
}

export function serviceLabel(rawSlug) {
  const slug = serviceSlug(rawSlug)
  if (SERVICE_NAMES[slug]) return SERVICE_NAMES[slug]
  return slug
    .split('-')
    .filter(Boolean)
    .map((w, i) => {
      if (i === 0 && w === 'aws') return 'AWS'
      if (i === 0 && w === 'amazon') return 'Amazon'
      return WORDS[w] ?? w.charAt(0).toUpperCase() + w.slice(1)
    })
    .join(' ')
}

// Splits a feed <category> value into topic and service labels
export function parseCategoryPaths(rawCategories) {
  const topics = new Set()
  const services = new Set()
  for (const raw of rawCategories) {
    for (const part of raw.split(',').map((p) => p.trim()).filter(Boolean)) {
      const slug = part.split('/').pop()
      if (!slug) continue
      if (part.startsWith('marketing:marchitecture/')) {
        const label = topicLabel(slug)
        if (label) topics.add(label)
      } else if (part.startsWith('general:products/')) {
        services.add(serviceLabel(slug))
      }
    }
  }
  return { topics: [...topics], services: [...services] }
}

// Items saved before topics/services were split only have Title Cased labels
// such as "Amazon Ec2" or "Aiml". Rebuild the slug and classify it again.
export function parseLegacyLabels(labels) {
  const topics = new Set()
  const services = new Set()
  for (const label of labels) {
    const slug = label.toLowerCase().trim().replace(/\s+/g, '-')
    if (/^(amazon|aws)-/.test(slug) || slug === 'elastic-load-balancing') {
      services.add(serviceLabel(slug))
    } else {
      const topic = topicLabel(slug)
      if (topic) topics.add(topic)
    }
  }
  return { topics: [...topics], services: [...services] }
}
