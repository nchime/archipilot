"use client";

import React from "react";
import { getAwsService } from "@/data/awsCatalog";

interface AwsServiceIconProps {
  serviceId: string;
  size?: number;
  className?: string;
  bare?: boolean;
}

function renderGlyph(serviceId: string): React.ReactNode {
  switch (serviceId) {
    case "ext.users":
      return (
        <>
          <circle cx="9" cy="8.5" r="3" />
          <path d="M3.5 18.5c0-2.8 2.4-4.8 5.5-4.8s5.5 2 5.5 4.8" />
          <circle cx="16.5" cy="9.5" r="2.2" />
          <path d="M15.5 14.2c2.2.3 4 1.8 4 4.3" />
        </>
      );
    case "ext.api":
      return (
        <>
          <rect x="4" y="4" width="16" height="6" rx="1.5" />
          <rect x="4" y="14" width="16" height="6" rx="1.5" />
          <circle cx="8" cy="7" r="1" fill="currentColor" stroke="none" />
          <circle cx="8" cy="17" r="1" fill="currentColor" stroke="none" />
          <path d="M12 10v4" />
        </>
      );
    case "aws.route53":
      return (
        <>
          <path d="M12 3L4 7v6c0 4.5 3.4 7.5 8 8.5 4.6-1 8-4 8-8.5V7l-8-4z" />
          <path d="M9 11l3-3 3 3" />
          <path d="M12 8v8" />
          <circle cx="12" cy="16.5" r="1" fill="currentColor" stroke="none" />
        </>
      );
    case "aws.cloudfront":
      return (
        <>
          <circle cx="12" cy="12" r="8" />
          <ellipse cx="12" cy="12" rx="3.8" ry="8" />
          <path d="M4.5 9.5h15M4.5 14.5h15" />
        </>
      );
    case "aws.waf":
      return (
        <>
          <path d="M12 3L5 6v5.5c0 4.6 3 7.8 7 9.5 4-1.7 7-4.9 7-9.5V6l-7-3z" />
          <path d="M8.5 11.5h7M8.5 14.5h7M12 8.5v7.5" />
        </>
      );
    case "aws.apigateway":
      return (
        <>
          <path d="M4 6h4v12H4zM16 6h4v12h-4z" />
          <path d="M8 9h8M8 15h8" />
          <circle cx="12" cy="12" r="1.8" />
        </>
      );
    case "aws.alb":
    case "aws.nlb":
      return (
        <>
          <circle cx="6" cy="12" r="2.2" />
          <circle cx="18" cy="6.5" r="2" />
          <circle cx="18" cy="12" r="2" />
          <circle cx="18" cy="17.5" r="2" />
          <path d="M8.2 12h4.3M12.5 12l3.5-5M12.5 12h3.5M12.5 12l3.5 5" />
        </>
      );
    case "aws.nat":
    case "aws.igw":
      return (
        <>
          <circle cx="12" cy="12" r="7.5" />
          <path d="M7.5 12h9M13.5 8.5L17 12l-3.5 3.5" />
        </>
      );
    case "aws.ec2":
      return (
        <>
          <rect x="6" y="6" width="12" height="12" rx="1.8" />
          <path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3" />
          <rect x="9.5" y="9.5" width="5" height="5" rx="0.8" />
        </>
      );
    case "aws.ecs_fargate":
      return (
        <>
          <path d="M12 3.5L19 7.5v9L12 20.5 5 16.5v-9L12 3.5z" />
          <path d="M12 12l7-4.5M12 12v8.5M12 12L5 7.5" />
        </>
      );
    case "aws.eks":
      return (
        <>
          <polygon points="12,3 19.8,7.5 19.8,16.5 12,21 4.2,16.5 4.2,7.5" />
          <circle cx="12" cy="12" r="3" />
          <path d="M12 3v6M12 15v6M4.2 7.5l5.2 3M14.6 13.5l5.2 3M19.8 7.5l-5.2 3M9.4 13.5l-5.2 3" />
        </>
      );
    case "aws.lambda":
      return (
        <>
          <path d="M6.5 19L11.5 9.5M8.5 5h3.2l5.8 14h-2.8l-2.3-5.6" strokeWidth="2.1" />
        </>
      );
    case "aws.apprunner":
      return (
        <>
          <path d="M5 17l4.5-10h4L18 17" />
          <path d="M7.5 13h9" />
          <path d="M4 19.5h16" />
        </>
      );
    case "aws.batch":
      return (
        <>
          <rect x="4" y="4" width="6.5" height="6.5" rx="1" />
          <rect x="13.5" y="4" width="6.5" height="6.5" rx="1" />
          <rect x="4" y="13.5" width="6.5" height="6.5" rx="1" />
          <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1" />
        </>
      );
    case "aws.aurora":
    case "aws.rds":
      return (
        <>
          <ellipse cx="12" cy="6.5" rx="7" ry="2.8" />
          <path d="M5 6.5v11c0 1.6 3.1 2.8 7 2.8s7-1.2 7-2.8v-11" />
          <path d="M5 12c0 1.6 3.1 2.8 7 2.8s7-1.2 7-2.8" />
        </>
      );
    case "aws.dynamodb":
      return (
        <>
          <ellipse cx="12" cy="6" rx="6.5" ry="2.4" />
          <path d="M5.5 6v12c0 1.3 2.9 2.4 6.5 2.4s6.5-1.1 6.5-2.4V6" />
          <path d="M13 9.5l-3.5 4.2h3L11 17.5" strokeWidth="1.9" />
        </>
      );
    case "aws.elasticache":
      return (
        <>
          <path d="M13 3L5.5 13h5.5l-1 8L18.5 11H13l0-8z" />
        </>
      );
    case "aws.opensearch":
      return (
        <>
          <circle cx="10.5" cy="10.5" r="5.8" />
          <path d="M15 15l4.8 4.8" strokeWidth="2.1" />
          <path d="M8 10.5h5M10.5 8v5" />
        </>
      );
    case "aws.s3":
      return (
        <>
          <path d="M6 6.5l1.5 12c.2 1.2 2.1 2 4.5 2s4.3-.8 4.5-2l1.5-12" />
          <ellipse cx="12" cy="6.5" rx="6" ry="2.2" />
          <path d="M8.5 12.5c1 .7 2.2 1 3.5 1s2.5-.3 3.5-1" />
        </>
      );
    case "aws.efs":
      return (
        <>
          <path d="M3.5 7.5A2 2 0 0 1 5.5 5.5h4.2l2 2h6.8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-10z" />
          <path d="M8 13.5h8" />
        </>
      );
    case "aws.sqs":
      return (
        <>
          <rect x="3.5" y="6" width="17" height="12" rx="2" />
          <path d="M8 6v12M12.5 6v12M16.5 10l2 2-2 2" />
        </>
      );
    case "aws.sns":
      return (
        <>
          <circle cx="6.5" cy="12" r="2.2" />
          <circle cx="17.5" cy="6" r="2" />
          <circle cx="17.5" cy="12" r="2" />
          <circle cx="17.5" cy="18" r="2" />
          <path d="M8.7 11l6.8-4M8.7 12h6.8M8.7 13l6.8 4" />
        </>
      );
    case "aws.eventbridge":
      return (
        <>
          <circle cx="12" cy="12" r="3" />
          <path d="M4 12h5M15 12h5M6.5 6.5l3.4 3.4M14.1 14.1l3.4 3.4M17.5 6.5l-3.4 3.4M9.9 14.1l-3.4 3.4" />
        </>
      );
    case "aws.stepfunctions":
      return (
        <>
          <rect x="4" y="4.5" width="6" height="4.5" rx="1" />
          <rect x="14" y="9.8" width="6" height="4.5" rx="1" />
          <rect x="4" y="15" width="6" height="4.5" rx="1" />
          <path d="M10 6.8h2.5v5.2H14M14 12h-1.5v5.2H10" />
        </>
      );
    case "aws.cognito":
      return (
        <>
          <circle cx="12" cy="8.5" r="3.2" />
          <path d="M6 19c0-3 2.7-5 6-5s6 2 6 5" />
          <path d="M16.5 6.5l1.5 1.5 3-3" />
        </>
      );
    case "aws.secretsmanager":
    case "aws.kms":
      return (
        <>
          <circle cx="9" cy="11" r="3.5" />
          <path d="M12 13l7 7M16.5 17.5l2-2M14.5 15.5l1.8-1.8" />
        </>
      );
    case "aws.bedrock":
      return (
        <>
          <path d="M12 3.5l2.2 5.3L19.5 11l-5.3 2.2L12 18.5l-2.2-5.3L4.5 11l5.3-2.2L12 3.5z" />
          <circle cx="18" cy="5.5" r="1.2" fill="currentColor" stroke="none" />
          <circle cx="6" cy="17.5" r="1" fill="currentColor" stroke="none" />
        </>
      );
    case "aws.kinesis":
    case "aws.firehose":
      return (
        <>
          <path d="M3.5 8c3 0 4.5 2 8.5 2s5.5-2 8.5-2" />
          <path d="M3.5 12c3 0 4.5 2 8.5 2s5.5-2 8.5-2" />
          <path d="M3.5 16c3 0 4.5 2 8.5 2s5.5-2 8.5-2" />
        </>
      );
    case "aws.glue":
      return (
        <>
          <circle cx="7" cy="12" r="3" />
          <circle cx="17" cy="7" r="2.5" />
          <circle cx="17" cy="17" r="2.5" />
          <path d="M9.8 10.8l4.9-2.6M9.8 13.2l4.9 2.6" />
        </>
      );
    case "aws.athena":
      return (
        <>
          <path d="M4.5 17.5h15" />
          <path d="M6.5 17.5V9.5M12 17.5V7.5M17.5 17.5V11.5" strokeWidth="2.4" />
          <circle cx="12" cy="5" r="1.3" fill="currentColor" stroke="none" />
        </>
      );
    case "aws.quicksight":
      return (
        <>
          <rect x="4" y="4" width="16" height="16" rx="2" />
          <path d="M8 15v-3M12 15V9M16 15v-5" strokeWidth="2" />
        </>
      );
    case "aws.cloudwatch":
      return (
        <>
          <circle cx="11" cy="11" r="5.5" />
          <path d="M15.2 15.2L19.5 19.5" strokeWidth="2" />
          <path d="M8 12l2-2.2 1.8 1.6 2.2-2.4" />
        </>
      );
    case "aws.ses":
      return (
        <>
          <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
          <path d="M4.5 7l7.5 5.5L19.5 7" />
        </>
      );
    case "aws.mediaconvert":
      return (
        <>
          <rect x="3.5" y="5" width="17" height="14" rx="2" />
          <polygon points="10,9 16,12 10,15" fill="currentColor" stroke="none" />
        </>
      );
    case "group.aws_cloud":
      return (
        <path d="M6.5 17.5h11a3.5 3.5 0 0 0 .4-7A5 5 0 0 0 8.2 9a3.8 3.8 0 0 0-1.7 8.5z" />
      );
    case "group.vpc":
      return (
        <>
          <rect x="4" y="5" width="16" height="14" rx="2" strokeDasharray="3 2" />
          <path d="M8 12h8M12 8v8" />
        </>
      );
    case "group.public_subnet":
      return (
        <>
          <rect x="4" y="5" width="16" height="14" rx="2" />
          <path d="M9.5 12h5M12 9.5l2.5 2.5-2.5 2.5" />
        </>
      );
    case "group.private_subnet":
      return (
        <>
          <rect x="6" y="11" width="12" height="8" rx="1.5" />
          <path d="M8.5 11V8.5a3.5 3.5 0 0 1 7 0V11" />
        </>
      );
    case "group.az":
    case "group.asg":
      return (
        <>
          <rect x="4" y="4" width="16" height="16" rx="2" strokeDasharray="3 2" />
          <path d="M8 12h8M12 8v8" />
        </>
      );
    default:
      return (
        <>
          <rect x="5" y="5" width="14" height="14" rx="2.5" />
          <circle cx="12" cy="12" r="2.5" />
        </>
      );
  }
}

export function AwsServiceIcon({
  serviceId,
  size = 36,
  className = "",
  bare = false,
}: AwsServiceIconProps) {
  const service = getAwsService(serviceId);
  const svgSize = Math.round(size * 0.62);

  if (bare) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={service.color}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
      >
        {renderGlyph(serviceId)}
      </svg>
    );
  }

  return (
    <div
      style={{
        width: size,
        height: size,
        backgroundColor: service.color,
      }}
      className={`inline-flex shrink-0 items-center justify-center rounded-lg text-white shadow-xs ${className}`}
    >
      <svg
        width={svgSize}
        height={svgSize}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {renderGlyph(serviceId)}
      </svg>
    </div>
  );
}
