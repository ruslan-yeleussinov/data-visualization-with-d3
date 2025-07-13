import * as d3 from "d3";

document.addEventListener('DOMContentLoaded', function () {
  fetch('https://raw.githubusercontent.com/freeCodeCamp/ProjectReferenceData/master/cyclist-data.json')
  .then(response => response.json())
  .then(data => { 

    // Set up dimensions and padding for the SVG
    const w = 1280;
    const h = 630;
    const padding = 60; 

    // Create the SVG element
    const svg = d3
      .select('body')
      .append('svg')
      .attr('width', w)
      .attr('height', h)
      .attr("viewBox", `0 0 ${w} ${h}`)
      .attr("preserveAspectRatio", "xMidYMid meet")
      .attr("class", "responsive-svg");

    // Add title and subtitle
    svg
      .append('text')
      .attr('id', 'title')
      .attr('x', w / 2)
      .attr('y', 40)
      .attr('text-anchor', 'middle')
      .style('font-size', '2em')
      .text('Doping in Professional Bicycle Racing');

    svg
      .append('text')
      .attr('id', 'subtitle')
      .attr('x', w / 2)
      .attr('y', 70)
      .attr('text-anchor', 'middle')
      .style('font-size', '1.3em')
      .text("35 Fastest times up Alpe d'Huez");

    // Calculate min and max values for the scales
    const minYear = d3.min(data, d => d.Year);
    const maxYear = d3.max(data, d => d.Year);
    const minTime = d3.min(data, d => d.Seconds);
    const maxTime = d3.max(data, d => d.Seconds);

    // Set up scales
    const xScale = d3
      .scaleTime()
      .domain([new Date(minYear - 1, 0), new Date(maxYear + 1, 0)])
      .range([padding, w - padding]);

    const yScale = d3
      .scaleLinear()
      .domain([minTime - 10, maxTime + 10])
      .range([padding, h - padding]);

    // Create axes
    const xAxis = d3.axisBottom(xScale);

    const yAxis = d3.axisLeft(yScale)
      .tickFormat(d => {
        const minutes = Math.floor(d / 60);
        const seconds = d % 60;
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
      });

    // Append axes to the SVG
    svg
      .append('g')
      .attr('transform', `translate(0, ${h - padding})`)
      .attr('id', 'x-axis')
      .call(xAxis);

    svg
      .append('g')
      .attr('transform', `translate(${padding}, 0)`)
      .attr('id', 'y-axis')
      .call(yAxis);

    // Create tooltip
    const tooltip = d3
      .select('body')
      .append('div')
      .attr('id', 'tooltip')
      .style('opacity', 0)
      .style('position', 'absolute')
      .style('background', '#fff')
      .style('border', '1px solid #555')
      .style('border-radius', '5px')
      .style('box-shadow', '0 2px 5px rgba(0, 0, 0, 0.2)')
      .style('padding', '10px')
      .style('pointer-events', 'none');

    // Create circles for each data point
    svg
      .selectAll('circle')
      .data(data)
      .enter()
      .append('circle')
      .attr('class', 'dot')
      .attr('data-xvalue', d => d.Year)
      .attr('data-yvalue', d => new Date(1970, 0, 1, 0, Math.floor(d.Seconds / 60), d.Seconds % 60))
      .attr('cx', d => xScale(new Date(d.Year, 0)))
      .attr('cy', d => yScale(d.Seconds))
      .attr('r', d => 5)
      .attr('fill', d => d.Doping ? '#2d369c' : '#239943')
      .style('opacity', 0.7)
      .style('stroke', 'black')
      .style('stroke-width', 1)
      .on('mouseover', function(event, d) {
        d3
          .select(this)
          .transition()
          .duration(200)
          .attr('r', 8);

        tooltip
          .style('opacity', 0.9)
          .html(`${d.Name}: ${d.Nationality} (${d.Year})<br>Time: ${d.Time}<br>${d.Doping}`)
          .style('transition', 'opacity 0.5s')
          .attr('data-year', d.Year)
          .style('left', (event.pageX + 20) + 'px')
          .style('top', (event.pageY - 30) + 'px');
      })
      .on('mousemove', function(event) {
        tooltip
          .style('left', (event.pageX + 20) + 'px')
          .style('top', (event.pageY - 30) + 'px');
      })
      .on('mouseout', function() {
        d3
          .select(this)
          .transition()
          .duration(200)
          .attr('r', 5);

        tooltip
          .style('opacity', 0);
      });

    // Create legend
    const legend = svg
      .append('g')
      .attr('id', 'legend')
      .attr('transform', `translate(${w - 300}, ${padding + 40})`);

    legend
      .append('rect')
      .attr('x', 0)
      .attr('y', 30)
      .attr('width', 20)
      .attr('height', 20)
      .attr('fill', '#239943')
      .style('opacity', 0.7)
      .style('stroke', 'black')
      .style('stroke-width', 0.5);

    legend
      .append('text')
      .attr('x', 30)
      .attr('y', 45)
      .text('No doping allegations');

    legend
      .append('rect')
      .attr('x', 0)
      .attr('y', 60)
      .attr('width', 20)
      .attr('height', 20)
      .attr('fill', '#2d369c')
      .style('opacity', 0.7)
      .style('stroke', 'black')
      .style('stroke-width', 0.5);

    legend
      .append('text')
      .attr('x', 30)
      .attr('y', 75)
      .text('Riders with doping allegations');
  });
});