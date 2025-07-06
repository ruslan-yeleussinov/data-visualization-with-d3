import * as d3 from "d3";

const url = 'https://raw.githubusercontent.com/freeCodeCamp/ProjectReferenceData/master/global-temperature.json';

document.addEventListener('DOMContentLoaded', function () {
  const w = 1400;
  const h = 540;
  const paddingTop = 0;
  const paddingBottom = 160;
  const paddingRight = 50;
  const paddingLeft = 120; 

  fetch(url)
  .then(response => response.json())
  .then(data => { 

    // Create tooltip
    d3.select("body")
      .append("div")
      .attr("id", "tooltip")
      .style("opacity", 0)
      .style("position", "absolute")
      .style("background", "rgba(0,0,0,0.8)")
      .style("color", "#fff")
      .style("padding", "8px")
      .style("border-radius", "4px")
      .style("pointer-events", "none");

    const svg = d3
      .select('body')
      .append('svg')
      .attr('width', w)
      .attr('height', h);

    const dataset = data.monthlyVariance;
    const baseTemp = data.baseTemperature;

    // Get all years and months
    const years = dataset.map(d => d.year);
    const months = dataset.map(d => d.month);

    // Set up x and y scales (band scales are good for discrete values)
    const xScale = d3.scaleBand()
      .domain(years)
      .range([paddingLeft, w - paddingRight]);

    const yScale = d3.scaleBand()
      .domain([1,2,3,4,5,6,7,8,9,10,11,12])
      .range([paddingTop, h - paddingBottom]);

    const minTemp = d3.min(dataset, d => baseTemp + d.variance);
    const maxTemp = d3.max(dataset, d => baseTemp + d.variance);

    const colorDomain = d3.range(minTemp, maxTemp, (maxTemp - minTemp) / 10);
    const colorRange = d3.schemeRdYlBu[11].reverse(); // 11 colors, reversed for blue=cold

    const colorScale = d3.scaleThreshold()
      .domain(colorDomain)
      .range(colorRange);

    const xAxis = d3
      .axisBottom(xScale)
      .tickValues(
        xScale.domain().filter(year => year % 10 === 0)
      )
      .tickFormat(year => year);

    const yAxis = d3
      .axisLeft(yScale)
      .tickValues(yScale.domain())
      .tickFormat(month => {
        const date = new Date(0);
        date.setUTCMonth(month - 1); // month is 1-indexed in the dataset
        return d3.utcFormat('%B')(date);
      })
      .tickSize(10, 1);

    // Append x-axis (years) to the SVG
    svg.append("g")
      .attr("id", "x-axis")
      .attr("transform", `translate(0, ${h - paddingBottom})`)
      .call(xAxis);

    // Append y-axis (months) to the SVG
    svg.append("g")
      .attr("id", "y-axis")
      .attr("transform", `translate(${paddingLeft}, 0)`)
      .call(yAxis);

    svg.selectAll('rect')
      .data(dataset)
      .enter()
      .append('rect')
      .attr('x', d => xScale(d.year))
      .attr('y', d => yScale(d.month))
      .attr('width', xScale.bandwidth())
      .attr('height', yScale.bandwidth())
      .attr('fill', d => colorScale(baseTemp + d.variance))
      .attr('data-month', d => d.month - 1)
      .attr('data-year', d => d.year)
      .attr('data-temp', d => baseTemp + d.variance)
      .attr('class', 'cell')
      .on("mouseover", function(event, d) {
        const temp = (baseTemp + d.variance).toFixed(3);
        const month = d3.utcFormat("%B")(new Date(0, d.month - 1));
        d3.select("#tooltip")
          .style("opacity", 0.9)
          .html(
            `Year: ${d.year}<br>Month: ${month}<br>Temp: ${temp}°C<br>Variance: ${d.variance.toFixed(3)}`
          )
          .attr("data-year", d.year)
          .style("left", (event.pageX + 10) + "px")
          .style("top", (event.pageY - 28) + "px");
      })
      .on("mouseout", function() {
        d3.select("#tooltip").style("opacity", 0);
      });

    // Create legend
    const legendWidth = 400;
    const legendHeight = 30;
    const legendRectWidth = legendWidth / colorRange.length;
    const legendX = paddingLeft + 40;
    const legendY = h - paddingBottom + 40;

    const legend = svg.append("g")
      .attr("id", "legend")
      .attr("transform", `translate(${legendX}, ${legendY})`);

    // Draw color rectangles
    legend.selectAll("rect")
      .data(colorRange)
      .enter()
      .append("rect")
      .attr("x", (d, i) => i * legendRectWidth)
      .attr("y", 0)
      .attr("width", legendRectWidth)
      .attr("height", legendHeight)
      .attr("fill", d => d)
      .attr("stroke", "#ccc");

    // Define legend scale and axis
    const legendScale = d3.scaleLinear()
      .domain([d3.min(colorDomain), d3.max(colorDomain)])
      .range([0, legendWidth]);

    const legendAxis = d3.axisBottom(legendScale)
      .tickValues(colorDomain.concat(d3.max(colorDomain)))
      .tickFormat(d3.format(".1f"));

    legend.append("g")
      .attr("transform", `translate(0, ${legendHeight})`)
      .call(legendAxis);
    });
});