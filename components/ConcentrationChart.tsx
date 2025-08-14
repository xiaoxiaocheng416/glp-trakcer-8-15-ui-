import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Svg, { Path, Line, Circle, Text as SvgText } from 'react-native-svg';
import { theme } from '../constants/theme';
import { format, subDays } from 'date-fns';
// @ts-ignore - JavaScript module
import { generateConcentrationCurve } from '../utils/concentration-algorithm';
import { Typography, Card } from './ui';

interface ConcentrationChartProps {
  days?: number;
  injections?: any[];
}

const { width: screenWidth } = Dimensions.get('window');

export const ConcentrationChart: React.FC<ConcentrationChartProps> = ({ 
  days = 7,
  injections = [] 
}) => {
  const chartWidth = screenWidth - theme.spacing.md * 4;
  const chartHeight = 200;
  const padding = { top: 20, right: 20, bottom: 40, left: 40 };
  const graphWidth = chartWidth - padding.left - padding.right;
  const graphHeight = chartHeight - padding.top - padding.bottom;

  const generateData = () => {
    // Calculate start date for the chart
    const startDate = subDays(new Date(), days - 1);
    
    // Use new algorithm to generate curve data
    const curveData = generateConcentrationCurve(injections, days, startDate);
    
    // Convert to expected format
    return curveData.map(point => ({
      date: point.date,
      concentration: point.concentration
    }));
  };

  const data = generateData();
  const maxConcentration = Math.max(...data.map(d => d.concentration), 100);
  
  const getX = (index: number) => {
    return padding.left + (index / (data.length - 1)) * graphWidth;
  };

  const getY = (concentration: number) => {
    return padding.top + graphHeight - (concentration / maxConcentration) * graphHeight;
  };

  const pathData = data
    .map((point, index) => {
      const x = getX(index);
      const y = getY(point.concentration);
      return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
    })
    .join(' ');

  const areaPathData = `${pathData} L ${getX(data.length - 1)} ${
    padding.top + graphHeight
  } L ${padding.left} ${padding.top + graphHeight} Z`;

  return (
    <Card style={styles.container}>
      <Typography variant="h3">Concentration Trend</Typography>
      <Svg width={chartWidth} height={chartHeight}>
        <Path
          d={areaPathData}
          fill={theme.colors.primary + '20'}
          stroke="none"
        />
        
        <Path
          d={pathData}
          fill="none"
          stroke={theme.colors.primary}
          strokeWidth={2}
        />
        
        {data.map((point, index) => (
          <Circle
            key={index}
            cx={getX(index)}
            cy={getY(point.concentration)}
            r={4}
            fill={theme.colors.primary}
          />
        ))}
        
        <Line
          x1={padding.left}
          y1={padding.top + graphHeight}
          x2={padding.left + graphWidth}
          y2={padding.top + graphHeight}
          stroke={theme.colors.border}
          strokeWidth={1}
        />
        
        <Line
          x1={padding.left}
          y1={padding.top}
          x2={padding.left}
          y2={padding.top + graphHeight}
          stroke={theme.colors.border}
          strokeWidth={1}
        />
        
        {[0, 25, 50, 75, 100].map((value) => (
          <React.Fragment key={value}>
            <Line
              x1={padding.left - 5}
              y1={getY(value)}
              x2={padding.left}
              y2={getY(value)}
              stroke={theme.colors.border}
              strokeWidth={1}
            />
            <SvgText
              x={padding.left - 10}
              y={getY(value) + 4}
              fontSize={10}
              fill={theme.colors.textSecondary}
              textAnchor="end"
            >
              {value}%
            </SvgText>
          </React.Fragment>
        ))}
        
        {data.map((point, index) => {
          if (index % Math.ceil(data.length / 5) === 0 || index === data.length - 1) {
            return (
              <SvgText
                key={index}
                x={getX(index)}
                y={padding.top + graphHeight + 20}
                fontSize={10}
                fill={theme.colors.textSecondary}
                textAnchor="middle"
              >
                {format(point.date, 'MMM d')}
              </SvgText>
            );
          }
          return null;
        })}
      </Svg>
      
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: theme.colors.success }]} />
          <Typography variant="caption">Optimal (70-100%)</Typography>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: theme.colors.warning }]} />
          <Typography variant="caption">Moderate (30-70%)</Typography>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: theme.colors.danger }]} />
          <Typography variant="caption">Low (&lt;30%)</Typography>
        </View>
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: theme.spacing.md,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: theme.spacing.md,
    paddingTop: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.borderLight,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: theme.spacing.xs,
  },
});