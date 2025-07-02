import * as d3 from "d3";

const url = 'https://raw.githubusercontent.com/freeCodeCamp/ProjectReferenceData/master/cyclist-data.json';

document.addEventListener('DOMContentLoaded', function () {
  fetch(url)
  .then(response => response.json())
  .then(data => { 

    const w = 920;
    const h = 630;
    const padding = 60; 

    const svg = d3
      .select('body')
      .append('svg')
      .attr('width', w)
      .attr('height', h);

    svg.append('text')
      .attr('id', 'title')
      .attr('x', w / 2)
      .attr('y', 40)
      .attr('text-anchor', 'middle')
      .text('Doping in Professional Bicycle Racing');

    svg.append('text')
      .attr('id', 'subtitle')
      .attr('x', w / 2)
      .attr('y', 70)
      .attr('text-anchor', 'middle')
      .text("35 Fastest times up Alpe d'Huez");

    const minYear = d3.min(data, d => d.Year);
    const maxYear = d3.max(data, d => d.Year);

    const xScale = d3
      .scaleTime()
      .domain([new Date(minYear - 1, 0), new Date(maxYear + 1, 0)]) // add space before and after
      .range([padding, w - padding]);

    const minTime = d3.min(data, d => d.Seconds);
    const maxTime = d3.max(data, d => d.Seconds);

    const yScale = d3
      .scaleLinear()
      .domain([minTime - 10, maxTime + 10])
      .range([padding, h - padding]);

    const xAxis = d3.axisBottom(xScale);

    const yAxis = d3.axisLeft(yScale)
      .tickFormat(d => {
        const minutes = Math.floor(d / 60);
        const seconds = d % 60;
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
      });

    svg.append('g')
      .attr('transform', 'translate(0,' + (h - padding) + ')')
      .attr('id', 'x-axis')
      .call(xAxis);

    svg.append('g')
      .attr('transform', 'translate(60, 0)')
      .attr('id', 'y-axis')
      .call(yAxis);

    const tooltip = d3.select('body')
      .append('div')
      .attr('id', 'tooltip')
      .style('opacity', 0)
      .style('position', 'absolute')
      .style('background', '#fff')
      .style('border', '1px solid #333')
      .style('padding', '8px')
      .style('pointer-events', 'none')
      .style('transition', 'opacity 0.3s');

    svg.selectAll('circle')
      .data(data)
      .enter()
      .append('circle')
      .attr('class', 'dot')
      .attr('data-xvalue', d => d.Year)
      .attr('data-yvalue', d => {
        // Convert seconds to a Date object at 0 minutes, 0 seconds, then add d.Seconds
        return new Date(1970, 0, 1, 0, Math.floor(d.Seconds / 60), d.Seconds % 60);
      })
      .on('mouseover', function(event, d) {
        d3.select(this)
          .transition()
          .duration(200)
          .attr('r', 8);

        tooltip
          .style('opacity', 0.9)
          .html(`${d.Name}: ${d.Nationality} (${d.Year})<br>Time: ${d.Time}<br>${d.Doping}`)
          .attr('data-year', d.Year)
          .style('left', (event.pageX + 10) + 'px')
          .style('top', (event.pageY - 28) + 'px');
      })
      .on('mousemove', function(event) {
        tooltip
          .style('left', (event.pageX + 10) + 'px')
          .style('top', (event.pageY - 28) + 'px');
      })
      .on('mouseout', function() {
        d3.select(this)
          .transition()
          .duration(200)
          .attr('r', 5);
        tooltip.style('opacity', 0);
      })
      .attr('cx', d => xScale(new Date(d.Year, 0)))
      .attr('cy', d => yScale(d.Seconds))
      .attr('r', d => 5)
      .attr('fill', d => d.Doping ? 'blue' : 'orange');

    const legend = svg.append('g')
      .attr('id', 'legend')
      .attr('transform', `translate(${w - 250},${padding})`);

    legend.append('circle')
      .attr('cx', 0)
      .attr('cy', 30)
      .attr('r', 8)
      .attr('fill', 'orange');

    legend.append('text')
      .attr('x', 20)
      .attr('y', 35)
      .text('No doping allegations');

    legend.append('circle')
      .attr('cx', 0)
      .attr('cy', 60)
      .attr('r', 8)
      .attr('fill', 'blue');

    legend.append('text')
      .attr('x', 20)
      .attr('y', 65)
      .text('Riders with doping allegations');
  });
});