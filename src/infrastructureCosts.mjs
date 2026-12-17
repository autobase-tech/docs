// AWS Price List (us-east-1, 2026-12-17), with EC2 types from the Platform catalog.
// RDS Multi-AZ rates cover the writer and two readable standbys.
// https://pricing.us-east-1.amazonaws.com/offers/v1.0/aws/AmazonRDS/current/us-east-1/index.csv
// https://pricing.us-east-1.amazonaws.com/offers/v1.0/aws/AmazonEC2/current/us-east-1/index.csv
const AWS_MONTHLY_HOURS = 730;
const AWS_CLUSTER_NODES = 3;
const RDS_GP3_PRICE_PER_GIB = 0.345;
const EBS_GP3_PRICE_PER_GIB = 0.08;
// Match the RDS gp3 baseline of 12,000 IOPS and 500 MiB/s on each EC2 node.
const EBS_GP3_PERFORMANCE_COST = (12000 - 3000) * 0.005 + (500 - 125) * 0.04;

function awsExample({ label, storageGiB, rdsInstance, rdsHourly, ec2Instance, ec2Hourly }) {
  const managed = rdsHourly * AWS_MONTHLY_HOURS + storageGiB * RDS_GP3_PRICE_PER_GIB;
  const ec2Node = ec2Hourly * AWS_MONTHLY_HOURS + storageGiB * EBS_GP3_PRICE_PER_GIB + EBS_GP3_PERFORMANCE_COST;

  return {
    name: 'AWS',
    label,
    managed: Math.round(managed * 100) / 100,
    autobase: Math.round(AWS_CLUSTER_NODES * ec2Node * 100) / 100,
    rdsInstance,
    ec2Instance,
  };
}

// Azure Retail Prices API (East US, 2026-12-17), using VM types from the Platform catalog.
// Flexible Server bills provisioned Premium SSD capacity. Standard SSD LRS uses disk tiers.
// https://prices.azure.com/api/retail/prices
function azureExample({ label, vmInstance, flexibleHourly, vmHourly, diskSizeGiB, diskTier, diskMonthly }) {
  const monthlyHours = 730;
  const nodes = 3; // Flexible Server primary, HA standby, and one read replica.
  const flexibleStorageMonthly = diskSizeGiB * 0.115;
  const managed = nodes * (flexibleHourly * monthlyHours + flexibleStorageMonthly);
  const autobase = nodes * (vmHourly * monthlyHours + diskMonthly);

  return {
    name: 'Azure',
    label,
    managed: Math.round(managed * 100) / 100,
    autobase: Math.round(autobase * 100) / 100,
    vmInstance,
    diskSize: diskSizeGiB < 1024 ? `${diskSizeGiB} GiB` : `${diskSizeGiB / 1024} TiB`,
    diskTier,
  };
}

export const INFRASTRUCTURE_COSTS = {
  small: {
    label: '8 vCPU, 32 GB RAM, 500 GB storage',
    providers: [
      awsExample({
        label: '8 vCPU, 32 GiB RAM, 500 GiB storage',
        storageGiB: 500,
        rdsInstance: 'db.m6id.2xlarge',
        rdsHourly: 2.69,
        ec2Instance: 'm7i.2xlarge',
        ec2Hourly: 0.4032,
      }),
      { name: 'GCP', managed: 1956, autobase: 1105 },
      azureExample({
        label: '8 vCPU, 32 GiB RAM, 500 GiB storage',
        vmInstance: 'D8s_v6',
        flexibleHourly: 0.712,
        vmHourly: 0.403,
        diskSizeGiB: 512,
        diskTier: 'E20',
        diskMonthly: 38.40,
      }),
    ],
  },
  medium: {
    label: '32 vCPU, 128 GB RAM, 1 TB storage',
    providers: [
      awsExample({
        label: '32 vCPU, 128 GiB RAM, 1 TiB storage',
        storageGiB: 1024,
        rdsInstance: 'db.m6id.8xlarge',
        rdsHourly: 10.761,
        ec2Instance: 'm7i.8xlarge',
        ec2Hourly: 1.6128,
      }),
      { name: 'GCP', managed: 7154, autobase: 3913 },
      azureExample({
        label: '32 vCPU, 128 GiB RAM, 1 TiB storage',
        vmInstance: 'D32s_v6',
        flexibleHourly: 2.848,
        vmHourly: 1.613,
        diskSizeGiB: 1024,
        diskTier: 'E30',
        diskMonthly: 76.80,
      }),
    ],
  },
  large: {
    label: '96 vCPU, 768 GB RAM, 10 TB storage',
    providers: [
      awsExample({
        label: '96 vCPU, 768 GiB RAM, 10 TiB storage',
        storageGiB: 10240,
        rdsInstance: 'db.r6id.24xlarge',
        rdsHourly: 42.943,
        ec2Instance: 'r7i.24xlarge',
        ec2Hourly: 6.3504,
      }),
      { name: 'GCP', managed: 31127, autobase: 18872 },
      azureExample({
        label: '96 vCPU, 768 GiB RAM, 10 TiB storage',
        vmInstance: 'E96s_v6',
        flexibleHourly: 12,
        vmHourly: 6.35,
        diskSizeGiB: 16384,
        diskTier: 'E70',
        diskMonthly: 1228.80,
      }),
    ],
  },
};
export const formatCurrency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});
